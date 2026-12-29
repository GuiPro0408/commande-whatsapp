import inertia from '@inertiajs/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import laravel from 'laravel-vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.tsx'],
            refresh: true,
        }),
        // 13714, le port par défaut, sert déjà à d'autres projets Inertia.
        inertia({ ssr: { entry: 'resources/js/app.tsx', port: 13720 } }),
        react(),
        tailwindcss(),
    ],
    resolve: { alias: { '@': '/resources/js' } },
    server: { watch: { ignored: ['**/storage/framework/views/**'] } },
    // En ligne, le rendu côté serveur tourne sans node_modules.
    ssr: { noExternal: command === 'build' ? true : undefined },
}));
