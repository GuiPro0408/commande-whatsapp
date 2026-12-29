<?php

namespace Tests\Feature\Http\Controllers\Merchant;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Routing\Route as RoutingRoute;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class SessionControllerTest extends TestCase
{
    use RefreshDatabase;

    public function test_every_merchant_page_and_action_redirects_guests_to_login(): void
    {
        $routes = collect(Route::getRoutes()->getRoutes())->filter(fn (RoutingRoute $route) => str_starts_with((string) $route->getName(), 'merchant.'));
        $this->assertGreaterThan(15, $routes->count());

        foreach ($routes as $route) {
            $url = '/'.preg_replace('/\{\w+\}/', '1', $route->uri());

            $this->call($route->methods()[0], $url)->assertRedirect(route('login'));
        }
    }

    public function test_owner_logs_in_whatever_the_case_of_the_email(): void
    {
        $owner = User::factory()->create(['email' => 'boutique@example.com']);

        $response = $this->post('/gestion/connexion', ['email' => 'Boutique@Example.com', 'password' => 'password']);

        $response->assertRedirect('/gestion');
        $this->assertAuthenticatedAs($owner);
    }

    public function test_wrong_password_and_unknown_email_get_the_same_answer(): void
    {
        User::factory()->create(['email' => 'boutique@example.com']);

        $wrongPassword = $this->post('/gestion/connexion', ['email' => 'boutique@example.com', 'password' => 'faux']);
        $unknownEmail = $this->post('/gestion/connexion', ['email' => 'autre@example.com', 'password' => 'password']);

        $wrongPassword->assertSessionHasErrors(['email' => 'E-mail ou mot de passe incorrect.']);
        $unknownEmail->assertSessionHasErrors(['email' => 'E-mail ou mot de passe incorrect.']);
        $this->assertGuest();
    }

    public function test_login_is_blocked_for_a_while_after_five_failures(): void
    {
        $this->freezeTime();
        User::factory()->create(['email' => 'boutique@example.com']);
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->post('/gestion/connexion', ['email' => 'boutique@example.com', 'password' => 'faux']);
        }

        $blocked = $this->post('/gestion/connexion', ['email' => 'boutique@example.com', 'password' => 'password']);

        $blocked->assertSessionHasErrors(['email' => 'Trop d\'essais. Réessayez dans 60 secondes.']);
        $this->assertGuest();
    }

    public function test_logout_ends_the_session(): void
    {
        $this->actingAs(User::factory()->create());

        $response = $this->post('/gestion/deconnexion');

        $response->assertRedirect(route('login'));
        $this->assertGuest();
    }
}
