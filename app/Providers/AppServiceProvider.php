<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\View;
use App\Models\Menu;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Set migration loading paths to path of all the folder locations.
        // Thanks to https://dcblog.dev/laravel-organise-migrations-into-folders.
        $migrationsPath = database_path('migrations');
        $directories    = glob($migrationsPath . '/*', GLOB_ONLYDIR);
        $paths          = array_merge([$migrationsPath], $directories);
        $this->loadMigrationsFrom($paths);

        // Load menus for all views.
        View::composer('*', function ($view) {
            $view->with('menus', Menu::whereNull('parent_id')->where('is_active', 1)->with('children')->orderBy('position_parent')->get());
        });
    }
}
