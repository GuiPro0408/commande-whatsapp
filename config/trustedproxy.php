<?php

return [
    // Derrière un proxy ou un CDN : « * » si lui seul peut joindre le serveur, sinon ses adresses. Vide : aucun.
    'proxies' => env('TRUSTED_PROXIES'),
];
