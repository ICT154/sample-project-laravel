<?php

namespace App\Http\Controllers\ControlPanel;

use App\Http\Controllers\Controller;
use App\Models\ControlPanel\AccountSetting;
use Exception;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class Account extends Controller
{
    public function index(Request $request)
    {
        $title = "Account";
        $breadcrumbs = [
            "/" => "Home",
            "#" => "Account"
        ];

        $accountSettings = AccountSetting::with(['debitAccount', 'creditAccount'])->get();
        return view('control-panel.account.index', compact('title', 'breadcrumbs', 'accountSettings'));
    }

    public function save(Request $request)
    {
        $data = $request->input('rows');

        foreach ($data as $row) {
            if (!empty($row['id'])) {
                AccountSetting::where('id', $row['id'])->update([
                    'name' => $row['name'],
                    'debit_chart_of_account_id' => $row['debit'],
                    'credit_chart_of_account_id' => $row['credit']
                ]);
            } else {
                AccountSetting::create([
                    'name' => $row['name'],
                    'debit_chart_of_account_id' => $row['debit'],
                    'credit_chart_of_account_id' => $row['credit']
                ]);
            }
        }
        session()->flash('success', 'Account saved successfully!');
        return response()->json(['status' => 'success', 'message' => 'Account settings saved successfully.']);
    }
}
