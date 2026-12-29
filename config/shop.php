<?php

return [
    // Affiche le bandeau « commerce inventé ». Ce n'est pas un réglage du commerçant.
    'demo' => (bool) env('SHOP_DEMO', false),

    'demo_whatsapp' => env('SHOP_DEMO_WHATSAPP'),

    // Les horaires sont ceux de la boutique, quel que soit le fuseau du serveur ou du client.
    'timezone' => 'Indian/Mauritius',
];
