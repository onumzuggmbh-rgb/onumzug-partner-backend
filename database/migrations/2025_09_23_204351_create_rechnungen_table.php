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
        Schema::create('rechnungen', function (Blueprint $table) {
            $table->id();
            $table->date('datum');
            $table->string('rechnung_nr');
            $table->decimal('betrag', 10, 2);
            $table->foreignId('partner_id')->constrained('users');
            $table->string('pdf_filename')->nullable();
            $table->string('pdf_path')->nullable();
            $table->foreignId('created_by')->constrained('users');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rechnungen');
    }
};