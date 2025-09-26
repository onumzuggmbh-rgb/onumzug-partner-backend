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
        Schema::create('jobs', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('telefon');
            $table->boolean('demontage')->default(false);
            $table->boolean('montage')->default(false);
            $table->decimal('preis_inkl_mwst', 10, 2)->nullable();
            $table->datetime('umzugsdatum');
            $table->string('umzugstermin')->nullable();
            $table->json('auszugsadresse');
            $table->json('einzugsadresse');
            $table->text('umzugsgutliste')->nullable();
            
            $table->enum('status', ['offen', 'unter_pruefung', 'genehmigt', 'abgelehnt'])->default('offen');
            $table->foreignId('interested_partner_id')->nullable()->constrained('users');
            $table->foreignId('approved_partner_id')->nullable()->constrained('users');
            $table->foreignId('created_by')->constrained('users');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('jobs');
    }
};