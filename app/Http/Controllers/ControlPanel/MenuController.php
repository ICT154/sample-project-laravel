<?php

namespace App\Http\Controllers\ControlPanel;

use App\Http\Controllers\Controller;
use App\Models\Menu;
use Exception;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Yajra\DataTables\Facades\DataTables;

class MenuController extends Controller
{
    public function index(Request $request)
    {
        $title = "Menu & License Manager";
        $breadcrumbs = [
            "/" => "Home",
            "#" => "Menu & License Manager"
        ];
        return view('control-panel.menu.index', compact('title', 'breadcrumbs'));
    }

    public function create(Request $request)
    {
        $title = "Menu";
        $breadcrumbs = [
            "/" => "Home",
            "/control-panel/menu" => "Menu",
            "#" => "Create New Menu"
        ];
        $parents = Menu::where('parent_id', null)->get();
        return view('control-panel.menu.create', compact('title', 'breadcrumbs', 'parents'));
    }

    public function edit($id)
    {
        try {
            $decryptedId = Crypt::decryptString($id);
        } catch (DecryptException $e) {
            abort(404, "Invalid encrypted payload.");
        }

        $title = "Menu";
        $breadcrumbs = [
            "/" => "Home",
            "/control-panel/menu" => "Menu",
            "#" => "Edit Menu"
        ];
        $menu = Menu::find($decryptedId);
        $parents = Menu::where('parent_id', null)->get();
        return view('control-panel.menu.create', compact('title', 'breadcrumbs', 'menu', 'parents'));
    }

    public function store(Request $request)
    {
        try {
            DB::beginTransaction();
            $menu = new Menu();
            $menu->name = $request->name;
            $menu->abbreviation = $request->abbreviation;
            $menu->note = $request->note;
            $menu->licence = $request->licence;
            $menu->is_active = 1;
            $menu->separator_title_above = $request->separator_title_above;

            if ($request->parent_id != null && $request->parent_id != '0') {
                $menu->icon = null;
                $menu->url = $request->url;
                $menu->parent_id = $request->parent_id;
                $menu->position_parent = null;

                $childMenus = Menu::where('parent_id', $request->parent_id)
                    ->where('position_child', '>=', $request->position_child)
                    ->get();

                foreach ($childMenus as $child) {
                    $child->position_child += 1;
                    $child->save();
                }

                $menu->position_child = $request->position_child;
            } else {
                $menu->icon = $request->icon;
                $menu->url = "#";
                $menu->parent_id = null;

                $parentMenus = Menu::where('parent_id', null)
                    ->where('position_parent', '>=', $request->position_parent)
                    ->get();

                foreach ($parentMenus as $parent) {
                    $parent->position_parent += 1;
                    $parent->save();
                }

                $menu->position_parent = $request->position_parent;
                $menu->position_child = null;
            }

            $menu->save();
            DB::commit();
            return redirect()->route('menu.index');
        } catch (Exception $ex) {
            DB::rollBack();
            Log::error($ex);
            return back()->withErrors(['error' => 'Failed to save menu.']);
        }
    }

    public function update(Request $request, $id)
    {
        try {
            DB::beginTransaction();
            $menu = Menu::find(Crypt::decryptString($id));
            $menu->name = $request->name;
            $menu->abbreviation = $request->abbreviation;
            $menu->note = $request->note;
            $menu->licence = $request->licence;
            $menu->is_active = $request->is_active ? 1 : 0;
            $menu->separator_title_above = $request->separator_title_above;

            if ($request->parent_id != null) {
                $menu->icon = null;
                $menu->url = $request->url;
                $menu->parent_id = $request->parent_id;
                $menu->position_parent = null;

                $childMenus = Menu::where('parent_id', $request->parent_id)
                    ->where('position_child', '>=', $request->position_child)
                    ->get();

                foreach ($childMenus as $child) {
                    $child->position_child += 1;
                    $child->save();
                }

                $menu->position_child = $request->position_child;
            } else {
                $menu->icon = $request->icon;
                $menu->url = "#";
                $menu->parent_id = null;

                $parentMenus = Menu::where('parent_id', null)
                    ->where('position_parent', '>=', $request->position_parent)
                    ->get();

                foreach ($parentMenus as $parent) {
                    $parent->position_parent += 1;
                    $parent->save();
                }

                $menu->position_parent = $request->position_parent;
                $menu->position_child = null;
            }

            $menu->save();
            DB::commit();
            return redirect()->route('menu.index');
        } catch (Exception $ex) {
            DB::rollBack();
            Log::error($ex);
            dd($ex);
        }
    }

    public function toggle(Request $request, $id)
    {
        try {
            DB::beginTransaction();
            $menu = Menu::find(Crypt::decryptString($id));
            $menu->is_active = !$menu->is_active;
            $menu->save();
            DB::commit();
            return response()->json(['status' => 'success', 'message' => 'Menu status updated.']);
        } catch (Exception $ex) {
            DB::rollBack();
            Log::error($ex);
            return response()->json(['status' => 'error', 'message' => 'Failed to update menu status.', 'data' => $ex]);
        }
    }

    public function destroy(Request $request, $id)
    {
        try {
            DB::beginTransaction();
            $menu = Menu::find($id);
            $menu->delete();
            DB::commit();
            return redirect()->route('menu.index');
        } catch (Exception $ex) {
            DB::rollBack();
            Log::error($ex);
            return back();
        }
    }

    public function getData(Request $request)
    {
        $query = Menu::select(['id', 'name', 'abbreviation', 'icon', 'url', 'parent_id', 'position_parent', 'position_child', 'is_active', 'note', 'licence', 'separator_title_above']);

        return DataTables::of($query)
            ->filter(function ($query) use ($request) {
                if ($request->has('search') && $request->search['value'] != '') {
                    $search = $request->search['value'];
                    $query->where(function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%")
                            ->orWhere('url', 'like', "%{$search}%")
                            ->orWhere('note', 'like', "%{$search}%");
                    });
                }

                if ($request->has('filter') && $request->filter != '') {
                    $query->where('is_active', $request->filter);
                }

                if ($request->has('textfilter') && $request->textfilter != '') {
                    $query->where('name', 'like', "%{$request->textfilter}%")
                        ->orWhere('url', 'like', "%{$request->textfilter}%")
                        ->orWhere('note', 'like', "%{$request->textfilter}%");
                }
            })
            ->addIndexColumn()
            ->addColumn('actions', function ($row) {
                $encryptedId = Crypt::encryptString($row->id);
                $toggleButtonClass = $row->is_active == 1 ? 'btn-danger' : 'btn-success';
                $toggleIcon = $row->is_active == 1 ? 'fa-toggle-on' : 'fa-toggle-off';

                if ($row->parent_id == null && $row->url == '#') {
                    return '
                    <button class="btn btn-sm ' . $toggleButtonClass . ' btn-toggle-menu" data-id="' . htmlspecialchars($encryptedId, ENT_QUOTES, 'UTF-8') . '"><i class="fa ' . $toggleIcon . '"></i></button>
                    <button class="btn btn-sm btn-warning btn-edit-menu" data-id="' . htmlspecialchars($encryptedId, ENT_QUOTES, 'UTF-8') . '"><i class="fa fa-pencil"></i></button>
                    ';
                } else {
                    return '
                <button class="btn btn-sm ' . $toggleButtonClass . ' btn-toggle-menu" data-id="' . htmlspecialchars($encryptedId, ENT_QUOTES, 'UTF-8') . '"><i class="fa ' . $toggleIcon . '"></i></button>
                <button class="btn btn-sm btn-warning btn-edit-menu" data-id="' . htmlspecialchars($encryptedId, ENT_QUOTES, 'UTF-8') . '"><i class="fa fa-pencil"></i></button>
                <button class="btn btn-sm btn-info btn-set-licence" data-id="' . htmlspecialchars($encryptedId, ENT_QUOTES, 'UTF-8') . '"><i class="fa fa-key"></i></button>
                ';
                }
            })
            ->addColumn('status', function ($row) {
                return $row->is_active == 1 ? '<span class="text-success">Active</span>'
                    : '<span class="text-danger">Inactive</span>';
            })
            ->editColumn('parent_id', function ($row) {
                // jika kolomnya tidak null maka tampilkan nama parentnya berdasarkan id parentnya
                if ($row->parent_id != null) {
                    return Menu::find($row->parent_id)->name;
                } else {
                    return '-';
                }
            })
            ->editColumn('position_parent', function ($row) {
                return $row->position_parent == null ? '-' : $row->position_parent;
            })
            ->editColumn('position_child', function ($row) {
                return $row->position_child == null ? '-' : $row->position_child;
            })
            ->editColumn('licence', function ($row) {
                if ($row->parent_id == null && $row->url == '#') {
                    return '-';
                }
                try {
                    $licence_data = json_decode(Crypt::decryptString($row->licence));
                    $valid_until = new \DateTime($licence_data->valid_until);
                    $current_date = new \DateTime();

                    if ($valid_until < $current_date) {
                        return '<span class="badge badge-warning text-light">Licence Expired</span>';
                    }

                    return '<span class="badge badge-success text-light" data-toggle="tooltip" title="' . htmlspecialchars(json_encode($licence_data), ENT_QUOTES, 'UTF-8') . '">Licence Is Valid</span>';
                } catch (DecryptException $e) {
                    return '<span class="badge badge-danger text-light">Invalid Licence</span>';
                }
            })
            ->addColumn('valid_until', function ($row) {
                if ($row->parent_id == null && $row->url == '#') {
                    return '-';
                }
                try {
                    $licence_data = json_decode(Crypt::decryptString($row->licence));
                    $valid_until = new \DateTime($licence_data->valid_until);
                    $current_date = new \DateTime();

                    if ($valid_until < $current_date) {
                        return '<span class="badge badge-warning text-light">Licence Expired ' . htmlspecialchars($licence_data->valid_until, ENT_QUOTES, 'UTF-8') . '</span>';
                    }

                    return '<h4><span class="badge badge-success text-light" data-toggle="tooltip" title="' . htmlspecialchars(substr($row->licence, 0, 10) . '...', ENT_QUOTES, 'UTF-8') . '">' . htmlspecialchars($licence_data->valid_until, ENT_QUOTES, 'UTF-8') . '</span></h4>';
                } catch (\Throwable $th) {
                    return '<span class="badge badge-danger text-light">Invalid Licence</span>';
                }
            })
            ->rawColumns(['actions', 'status', 'licence', 'valid_until'])
            ->make(true);
    }

    public function get(Request $request, $id)
    {
        try {
            $decryptedId = Crypt::decryptString($id);
            $menu = Menu::find($decryptedId);
            try {
                $licence_data = Crypt::decryptString($menu->licence);
                $menu->licence_data = $licence_data;
            } catch (\Throwable $th) {
                $menu->licence_data = null;
            }
            return response()->json(['status' => 'success', 'message' => 'Success to get menu data.', 'data' => $menu]);
        } catch (Exception $ex) {
            Log::error($ex);
            return response()->json(['status' => 'error', 'message' => 'Failed to get menu data.', 'data' => $ex]);
        }
    }

    public function licence(Request $request, $id)
    {
        try {
            DB::beginTransaction();
            $menu = Menu::find(Crypt::decryptString($id));
            $array_licence_data = array(
                'created_at' => date('Y-m-d H:i:s'),
                'created_by' => auth()->user()->id . ' - ' . auth()->user()->name . ' - ' . auth()->user()->email,
                'user_agent' => $request->header('User-Agent'),
                'ip_address' => $request->ip(),
                'valid_until' => $request->end,
                'licence_data' => $menu->makeHidden('licence')->toArray()
            );
            $licence = Crypt::encryptString(json_encode($array_licence_data));
            $menu->licence = $licence;
            $menu->save();
            DB::commit();
            return response()->json(['status' => 'success', 'message' => 'Menu licence updated.']);
        } catch (Exception $ex) {
            DB::rollBack();
            Log::error($ex);
            return response()->json(['status' => 'error', 'message' => 'Failed to update menu licence.', 'data' => $ex]);
        }
    }
}
