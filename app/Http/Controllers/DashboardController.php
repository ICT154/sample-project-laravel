<?php

namespace App\Http\Controllers;

use App\Models\Purchase\PurchaseOrder;
use App\Models\Sales\SalesOrder;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $title = "Dashboard";
        $breadcrumbs = [
            "/" => "Home",
            "#" => ""
        ];

        return view('dashboard.index', compact('title', 'breadcrumbs'));
    }
}
