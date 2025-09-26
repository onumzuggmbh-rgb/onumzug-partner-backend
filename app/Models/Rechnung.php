<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Rechnung extends Model
{
    use HasFactory;

    protected $table = 'rechnungen';

    protected $fillable = [
        'datum',
        'rechnung_nr',
        'betrag',
        'partner_id',
        'pdf_filename',
        'pdf_path',
        'created_by',
    ];

    protected $casts = [
        'datum' => 'date',
        'betrag' => 'decimal:2',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relationships
    public function partner()
    {
        return $this->belongsTo(User::class, 'partner_id');
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    // Scopes
    public function scopeForPartner($query, $partnerId)
    {
        return $query->where('partner_id', $partnerId);
    }

    public function scopeWithPdf($query)
    {
        return $query->whereNotNull('pdf_path');
    }

    public function scopeWithoutPdf($query)
    {
        return $query->whereNull('pdf_path');
    }
}