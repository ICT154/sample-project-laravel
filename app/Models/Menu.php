<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use OwenIt\Auditing\Contracts\Auditable;

class Menu extends Model implements Auditable
{
    use \OwenIt\Auditing\Auditable;

    protected $table = 'menus';

    protected $fillable = ["name", "abbreviation", "icon", "url", "parent_id", "position_parent", "position_child", "is_active", "note", "separator_title_above"];

    /**
     * Get all menu children for the current menu.
     */
    public function children(): HasMany
    {
        return $this->hasMany(self::class, "parent_id")->where("is_active", 1)->orderBy("position_child");
    }
}
