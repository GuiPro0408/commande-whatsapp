<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SecurityHeaders
{
    /**
     * Interdit surtout d'afficher l'espace commerçant dans le cadre d'un autre site.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Content-Security-Policy', "frame-ancestors 'none'");
        // Un CDN n'ajoute rien à la page : Cloudflare y mettrait son script de statistiques.
        $response->headers->set('Cache-Control', 'no-cache, no-transform, private');

        return $response;
    }
}
