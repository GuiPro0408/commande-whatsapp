<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#FFC526">
        @if (config('shop.demo') || request()->is('gestion*'))
            <meta name="robots" content="noindex">
        @endif
        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        @foreach (['ubuntu-sans-latin', 'montserrat-latin-900-italic'] as $font)
            <link rel="preload" href="{{ Vite::asset("resources/fonts/{$font}.woff2") }}" as="font" type="font/woff2" crossorigin>
        @endforeach
        @viteReactRefresh
        @if (Vite::isRunningHot())
            @vite('resources/css/app.css')
        @else
            {{-- 7 ko compressés : dans la page, ils évitent un aller-retour avant le premier affichage. --}}
            <style>{!! Vite::content('resources/css/app.css') !!}</style>
        @endif
        @if ($page['component'] === 'menu')
            {{-- Connexion lente : le menu s'affiche avant que React réponde. On garde les appuis, rejoués par early-taps.ts. --}}
            <script>
                window.earlyTaps = {
                    buttons: [],
                    keep(event) {
                        const button = event.target.closest('button');
                        const { buttons } = window.earlyTaps;

                        if (button && !buttons.includes(button)) {
                            buttons.push(button);
                            button.setAttribute('aria-busy', 'true');
                        }
                    },
                };
                document.addEventListener('click', window.earlyTaps.keep, true);
            </script>
        @endif
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            <title>{{ config('app.name') }}</title>
        </x-inertia::head>
    </head>
    <body>
        <x-inertia::app />
    </body>
</html>
