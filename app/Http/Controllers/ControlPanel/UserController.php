<?php

namespace App\Http\Controllers\ControlPanel;

use App\Http\Controllers\Controller;
use App\Models\User;
use Exception;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Yajra\DataTables\Facades\DataTables;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $title = "User";
        $breadcrumbs = [
            "/" => "Home",
            "#" => "User"
        ];
        return view('control-panel.user.index', compact('title', 'breadcrumbs'));
    }

    public function create(Request $request)
    {
        $title = "User";
        $breadcrumbs = [
            "/" => "Home",
            "/control-panel/user" => "User",
            "#" => "Create New User"
        ];
        return view('control-panel.user.create', compact('title', 'breadcrumbs'));
    }

    public function edit($id)
    {
        try {
            $decryptedId = Crypt::decryptString($id);
        } catch (DecryptException $e) {
            abort(404, "Invalid encrypted payload.");
        }

        $title = "User";
        $breadcrumbs = [
            "/" => "Home",
            "/control-panel/user" => "User",
            "#" => "Edit User"
        ];
        $profile = User::find($decryptedId);
        return view('control-panel.user.create', compact('title', 'breadcrumbs', 'profile'));
    }

    public function changePassword(Request $request)
    {
        $title = "User";
        $breadcrumbs = [
            "/" => "Home",
            "#" => "Change Password"
        ];
        return view('control-panel.user.change-password', compact('title', 'breadcrumbs'));
    }

    public function store(Request $request)
    {
        try {
            DB::beginTransaction();
            $user = new User();
            $user->name = $request->name;
            $user->username = $request->username;
            $user->email = $request->email;
            $user->password = bcrypt('password');
            $user->save();
            DB::commit();
            return redirect()->route('user.index');
        } catch (Exception $ex) {
            DB::rollBack();
            Log::error($ex);
            return back();
        }
    }

    public function update(Request $request, $id)
    {
        try {
            DB::beginTransaction();
            $user = User::find($id);
            $user->name = $request->name;
            $user->username = $request->username;
            $user->email = $request->email;
            $user->save();
            DB::commit();
            return redirect()->route('user.index');
        } catch (Exception $ex) {
            DB::rollBack();
            Log::error($ex);
            return back();
        }
    }

    public function updatePassword(Request $request)
    {
        try {
            $user = Auth::user();
            if (!Hash::check($request->currentpassword, $user->password)) {
                return back()->withErrors(['currentpassword' => 'The current password is incorrect.']);
            }

            $user->password = Hash::make($request->newpassword);
            $user->save();
            Auth::logout();
            return redirect()->route('login');
        } catch (Exception $ex) {
            Log::error($ex);
        }
    }

    public function toggle(Request $request, $id)
    {
        try {
            DB::beginTransaction();
            $user = User::find(Crypt::decryptString($id));
            $user->is_active = !$user->is_active;
            $user->save();
            DB::commit();
            return response()->json(['status' => 'success', 'message' => 'User status updated.']);
        } catch (Exception $ex) {
            DB::rollBack();
            Log::error($ex);
            return response()->json(['status' => 'error', 'message' => 'Failed to update user status.', 'data' => $ex]);
        }
    }

    public function destroy(Request $request, $id)
    {
        try {
            DB::beginTransaction();
            $user = User::find($id);
            $user->save();
            DB::commit();
            return redirect()->route('user.index');
        } catch (Exception $ex) {
            DB::rollBack();
            Log::error($ex);
            return back();
        }
    }

    public function getData(Request $request)
    {
        $query = User::select(['id', 'name', 'username', 'email']);

        return DataTables::of($query)
            ->filter(function ($query) use ($request) {
                if ($request->has('textfilter') && $request->textfilter != '') {
                    $search = $request->textfilter;
                    $query->where(function ($q) use ($search) {
                        $q->where('name', 'like', "%{$search}%")
                            ->orWhere('username', 'like', "%{$search}%")
                            ->orWhere('email', 'like', "%{$search}%");
                    });
                }
            })
            ->addIndexColumn()
            ->addColumn('actions', function ($row) {
                $encryptedId = Crypt::encryptString($row->id);

                return '
                    <button class="btn btn-sm btn-warning btn-edit-user" data-id="' . htmlspecialchars($encryptedId, ENT_QUOTES, 'UTF-8') . '"><i class="fa fa-pencil"></i></button>';
            })
            ->rawColumns(['actions'])
            ->make(true);
    }

    public function getDetails(Request $request) {}

    public function getAutocomplete(Request $request)
    {
        $query = User::query();

        // Active filter.
        $query->where("is_active", 1);

        // Name filter.
        $query->when($request->search, function ($q, $search) {
            return $q->where('name', 'like', '%' . $search . '%');
        });

        return $query->get(["id", "name as label"]);
    }
}
