<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use PHPOpenSourceSaver\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    use HasFactory, Notifiable;

    protected $fillable = [
        'email',
        'password',
        'role',
        'is_active',
        
        // Admin fields
        'full_name',
        
        // Partner fields  
        'firmenname',
        'handelsregister_nr',
        'strasse_hausnummer',
        'ort',
        'plz',
        'mwst_nr',
        'steuernummer',
        'iban',
        'bic',
        'bank',
        'inhaber',
        'telefon',
        'gespraechspartner',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    // JWT methods
    public function getJWTIdentifier()
    {
        return $this->getKey();
    }

    public function getJWTCustomClaims()
    {
        return [];
    }

    // Relationships
    public function sentMessages()
    {
        return $this->hasMany(Message::class, 'sender_id');
    }

    public function receivedMessages()
    {
        return $this->hasMany(Message::class, 'recipient_id');
    }

    public function createdJobs()
    {
        return $this->hasMany(Job::class, 'created_by');
    }

    public function interestedJobs()
    {
        return $this->hasMany(Job::class, 'interested_partner_id');
    }

    public function approvedJobs()
    {
        return $this->hasMany(Job::class, 'approved_partner_id');
    }

    public function invoices()
    {
        return $this->hasMany(Rechnung::class, 'partner_id');
    }

    public function createdInvoices()
    {
        return $this->hasMany(Rechnung::class, 'created_by');
    }

    // Scopes
    public function scopePartners($query)
    {
        return $query->where('role', 'partner');
    }

    public function scopeAdmins($query)
    {
        return $query->where('role', 'admin');
    }

    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }
}