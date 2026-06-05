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
        Schema::create('menus', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('abbreviation')->nullable();
            $table->string('icon')->nullable();
            $table->string('url');
            $table->string('separator_title_above')->nullable();
            $table->unsignedBigInteger('parent_id')->nullable();
            $table->integer('position_parent')->nullable();
            $table->integer('position_child')->nullable();
            $table->boolean('is_active')->default(true);
            $table->string('note')->nullable();
            $table->longText('licence')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('menus');
    }
};
