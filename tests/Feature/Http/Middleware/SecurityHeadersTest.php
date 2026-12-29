<?php

namespace Tests\Feature\Http\Middleware;

use Tests\TestCase;

class SecurityHeadersTest extends TestCase
{
    public function test_a_cdn_is_asked_to_leave_the_pages_as_they_are(): void
    {
        $this->withoutVite()->get(route('login'))
            ->assertHeader('Cache-Control', 'no-cache, no-transform, private');
    }

    public function test_merchant_pages_cannot_be_framed_by_another_site(): void
    {
        $response = $this->withoutVite()->get(route('login'));

        $response->assertOk()
            ->assertHeader('Content-Security-Policy', "frame-ancestors 'none'")
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    }
}
