<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->enum('role', ['admin', 'partner'])->default('partner')->after('remember_token');
            $table->boolean('is_active')->default(true)->after('role');
            
            // Admin fields
            $table->string('full_name')->nullable()->after('is_active');
            
            // Partner fields
            $table->string('firmenname')->nullable()->after('full_name');
            $table->string('handelsregister_nr')->nullable()->after('firmenname');
            $table->string('strasse_hausnummer')->nullable()->after('handelsregister_nr');
            $table->string('ort')->nullable()->after('strasse_hausnummer');
            $table->string('plz')->nullable()->after('ort');
            $table->string('mwst_nr')->nullable()->after('plz');
            $table->string('steuernummer')->nullable()->after('mwst_nr');
            $table->string('iban')->nullable()->after('steuernummer');
            $table->string('bic')->nullable()->after('iban');
            $table->string('bank')->nullable()->after('bic');
            $table->string('inhaber')->nullable()->after('bank');
            $table->string('telefon')->nullable()->after('inhaber');
            $table->string('gespraechspartner')->nullable()->after('telefon');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'role', 'is_active', 'full_name', 'firmenname', 'handelsregister_nr',
                'strasse_hausnummer', 'ort', 'plz', 'mwst_nr', 'steuernummer',
                'iban', 'bic', 'bank', 'inhaber', 'telefon', 'gespraechspartner'
            ]);
        });
    }
};
