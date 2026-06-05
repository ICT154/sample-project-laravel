<?php

namespace App\Http\Controllers\ControlPanel;

use App\Http\Controllers\Controller;
use App\Models\Audit;
use Exception;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Yajra\DataTables\Facades\DataTables;

class AuditController extends Controller
{
    private array $modules = [
        "Chart of Account" => [
            "App\Models\Master\ChartOfAccount"
        ],
        "Account Payable" => [
            "App\Models\Accounting\AccountPayable",
            "App\Models\Accounting\AccountPayableDetail",
            "App\Models\Accounting\AccountPayableLoV",
        ],
        "Account Receivable" => [
            "App\Models\Accounting\AccountReceivable",
            "App\Models\Accounting\AccountReceivableDetail",
            "App\Models\Accounting\AccountReceivableLov",
            "App\Models\Accounting\AccountReceivableNumbering",
        ],
        "CB Receipt" => [
            "App\Models\Accounting\CBReceipt",
            "App\Models\Accounting\CBReceiptDetail"
        ],
        "CB Expense" => [
            "App\Models\Accounting\CBExpense",
            "App\Models\Accounting\CBExpenseDetail"
        ],
        "Account Mutation" => [
            "App\Models\Accounting\JournalEntry",
            "App\Models\Accounting\JournalEntryDetail"
        ]
    ];

    public function index(Request $request)
    {
        $title = "Audit";
        $breadcrumbs = [
            "/" => "Home",
            "#" => "Audit"
        ];
        return view('control-panel.audit.index', compact('title', 'breadcrumbs'));
    }

    public function getData(Request $request)
    {
        $allModels = collect($this->modules)->flatten()->toArray();

        $query = Audit::with(['user'])->orderBy('created_at', 'desc')
            ->whereIn('auditable_type', $allModels);

        if ($request->has('user') && $request->user != '') {
            $query->whereHas('user', function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->user . '%');
            });
        }

        if ($request->has('date_from') && $request->date_from != '') {
            $query->whereDate('created_at', '>=', $request->date_from);
        }

        if ($request->has('date_to') && $request->date_to != '') {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        if ($request->has('column') && $request->column != '') {
            $columns = array_map('trim', explode(',', $request->column));

            $query->where('event', 'updated')
                ->where(function ($q) use ($columns) {
                    foreach ($columns as $col) {
                        $q->orWhere('old_values', 'like', '%"' . $col . '"%')
                            ->orWhere('new_values', 'like', '%"' . $col . '"%');
                    }
                });
        }

        if ($request->has('model') && $request->model != '') {
            $selectedModule = $request->model;

            if (array_key_exists($selectedModule, $this->modules)) {
                $models = $this->modules[$selectedModule];
                $query->whereIn('auditable_type', $models);
            }
        }


        return DataTables::of($query)
            ->addIndexColumn()
            ->addColumn('date', function ($audit) {
                return formatDate($audit->created_at);
            })
            ->addColumn('user', function ($audit) {
                return $audit->user ? $audit->user->name : '-';
            })
            ->addColumn('model', function ($audit) {
                foreach ($this->modules as $moduleName => $models) {
                    if (in_array($audit->auditable_type, $models)) {
                        return $moduleName;
                    }
                }

                return class_basename($audit->auditable_type);
            })
            ->addColumn('changes', function ($audit) {
                return $this->renderDiff($audit->old_values, $audit->new_values);
            })
            ->rawColumns(['changes'])
            ->make(true);
    }

    private function renderDiff(?string $oldValues, ?string $newValues): string
    {
        $old = json_decode($oldValues ?? '{}', true);
        $new = json_decode($newValues ?? '{}', true);

        $html = '<ul class="list-disc pl-4">';

        $allKeys = collect(array_merge(array_keys($old), array_keys($new)))->unique();

        foreach ($allKeys as $key) {
            $oldVal = $old[$key] ?? null;
            $newVal = $new[$key] ?? null;

            if ($oldVal !== $newVal) {
                if ($oldVal !== null) {
                    $html .= "<li><span class='text-danger'>- {$key}: {$oldVal}</span></li>";
                }
                if ($newVal !== null) {
                    $html .= "<li><span class='text-success'>+ {$key}: {$newVal}</span></li>";
                }
            }
        }

        $html .= '</ul>';

        return $html;
    }
}
