<?php

namespace App\Http\Controllers;

use App\Models\Master\Company;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Mews\Captcha\Facades\Captcha;

class AuthController extends Controller
{
    public function index(Request $request)
    {
        if (Auth::check()) {
            return redirect()->intended('/');
        }

        $rememberTokenName = Auth::getRecallerName();
        if ($request->hasCookie($rememberTokenName)) {
            if (Auth::viaRemember()) {
                return redirect()->intended('/');
            }
        }

        return view('auth.login.index');
    }

    public function login(Request $request)
    {
        $rules = [
            'login' => 'required',
            'password' => 'required',
        ];

        if (!config('captcha.disable')) {
            $rules['captcha'] = 'required|captcha';
        }

        $request->validate($rules);

        $loginField = filter_var($request->input('login'), FILTER_VALIDATE_EMAIL) ? 'email' : 'username';
        $credentials = [
            $loginField => $request->input('login'),
            'password' => $request->input('password'),
        ];

        $userAgent = $request->header('User-Agent');
        $key = 'login.attempts.' . $request->ip() . '.' . md5($userAgent);
        $maxAttempts = 3;
        $decayMinutes = 15;

        if (RateLimiter::tooManyAttempts($key, $maxAttempts)) {
            return back()->withErrors([
                'loginError' => 'Too many login attempts. Please try again in ' . RateLimiter::availableIn($key) . ' seconds.',
            ]);
        }

        $remember = $request->has('remember');

        if (Auth::attempt($credentials, $remember)) {
            $request->session()->regenerate();
            RateLimiter::clear($key);

            if ($remember) {
                $rememberTokenName = Auth::getRecallerName();
                cookie()->queue(cookie(
                    $rememberTokenName,
                    $request->cookie($rememberTokenName),
                    43200
                ));
            }

            $company = Company::all();
            $request->session()->put('company', $company);
            return redirect()->intended('/');
        }

        RateLimiter::hit($key, $decayMinutes * 60);

        $attempts = RateLimiter::attempts($key);
        $remaining = max($maxAttempts - $attempts, 0);

        return back()->withErrors([
            'loginError' => 'Invalid credentials. Please try again, you have ' . $remaining . ' attempts remaining.',
        ]);
    }

    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect()->route('login');
    }
}
