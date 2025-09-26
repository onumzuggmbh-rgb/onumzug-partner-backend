<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Job extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'telefon',
        'demontage',
        'montage',
        'preis_inkl_mwst',
        'umzugsdatum',
        'umzugstermin',
        'auszugsadresse',
        'einzugsadresse',
        'umzugsgutliste',
        'status',
        'interested_partner_id',
        'approved_partner_id',
        'created_by',
    ];

    protected $casts = [
        'demontage' => 'boolean',
        'montage' => 'boolean',
        'preis_inkl_mwst' => 'decimal:2',
        'umzugsdatum' => 'datetime',
        'auszugsadresse' => 'array',
        'einzugsadresse' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // Relationships
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function interestedPartner()
    {
        return $this->belongsTo(User::class, 'interested_partner_id');
    }

    public function approvedPartner()
    {
        return $this->belongsTo(User::class, 'approved_partner_id');
    }

    public function messages()
    {
        return $this->hasMany(Message::class, 'job_id');
    }

    // Scopes
    public function scopeOpen($query)
    {
        return $query->where('status', 'offen');
    }

    public function scopeUnderReview($query)
    {
        return $query->where('status', 'unter_pruefung');
    }

    public function scopeApproved($query)
    {
        return $query->where('status', 'genehmigt');
    }

    public function scopeRejected($query)
    {
        return $query->where('status', 'abgelehnt');
    }

    public function scopeForPartner($query, $partnerId)
    {
        return $query->where(function ($q) use ($partnerId) {
            $q->where('status', 'offen')
              ->orWhere('interested_partner_id', $partnerId)
              ->orWhere('approved_partner_id', $partnerId);
        });
    }
}