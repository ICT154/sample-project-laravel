<?php

namespace App\Models\Master;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Company extends Model
{
    use SoftDeletes;

    protected $table = 'companies';

    protected $fillable = [
        'ref_id',
        'source_id',
        'name',
        'code',
        'address',
        'phone',
        'email',
        'tax_identification_number',
        'logo',
        'is_active',
        'note',
    ];

    protected $casts = [
        'ref_id' => 'integer',
        'is_active' => 'boolean',
    ];

    protected $dates = [
        'created_at',
        'updated_at',
        'deleted_at',
    ];
}
