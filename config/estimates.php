<?php

return [
    'admin_email' => env('ADMIN_EMAIL', 'admin@company.com'),
    'admin_password' => env('ADMIN_PASSWORD', 'password'),
    'manager_email' => env('MANAGER_EMAIL', 'manager@company.com'),
    'manager_password' => env('MANAGER_PASSWORD', 'password'),
    'default_hourly_rate' => env('DEFAULT_HOURLY_RATE', 150),
    'default_buffer' => env('DEFAULT_BUFFER', 1.2),
];
