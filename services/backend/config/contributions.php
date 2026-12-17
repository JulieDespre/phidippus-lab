<?php

return [

    'policy_version' => '1.0',

    'max_photos' => 5,

    'max_photo_size_kb' => 10240,

    'allowed_mime_types' => [
        'image/jpeg',
        'image/png',
        'image/webp',
    ],

    'consents' => [

        'education' =>
        'J’autorise l’utilisation de mes photographies dans le cadre du projet pédagogique Phidippus Lab.',

        'scientific_research' =>
        'J’autorise l’utilisation de mes photographies à des fins d’étude des Phidippus.',

        'model_training' =>
        'J’autorise l’utilisation de mes photographies pour le développement et l’entraînement d’outils automatisés d’analyse d’images.',

        'public_gallery' =>
        'J’autorise la publication de mes photographies dans une galerie publique.',

        'public_dataset' =>
        'J’autorise l’intégration de mes photographies dans un jeu de données public.',

    ],

];
