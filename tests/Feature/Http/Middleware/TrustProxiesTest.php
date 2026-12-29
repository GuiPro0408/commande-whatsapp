<?php

namespace Tests\Feature\Http\Middleware;

use Tests\TestCase;

class TrustProxiesTest extends TestCase
{
    public function test_the_proxy_gives_the_scheme_but_never_the_host(): void
    {
        config(['trustedproxy.proxies' => '*']);

        $location = $this->get('/gestion', ['X-Forwarded-Proto' => 'https', 'X-Forwarded-Host' => 'evil.example'])
            ->assertRedirect()
            ->headers->get('Location');

        $this->assertStringStartsWith('https://', $location);
        $this->assertStringNotContainsString('evil.example', $location);
    }
}
