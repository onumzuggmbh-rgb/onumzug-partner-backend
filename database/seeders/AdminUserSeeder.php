<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        User::create([
            'name' => 'OnUmzug Administrator',
            'email' => 'info@onumzug.de',
            'password' => Hash::make('Mustafa2024$'),
            'role' => 'admin',
            'is_active' => true,
            'full_name' => 'OnUmzug Administrator',
        ]);
        
        $this->command->info('Default admin user created successfully!');
        $this->command->info('Email: info@onumzug.de');
        $this->command->info('Password: Mustafa2024$');
    }
}
