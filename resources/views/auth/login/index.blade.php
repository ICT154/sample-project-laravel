<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="ERP BASE">
    <meta name="author" content="ERP BASE">
    <meta name="robots" content="noindex, nofollow">

    <title>ACC-Login</title>
    <link rel="shortcut icon" href="{{ asset('assets/logo-ril.png') }}">

    <!-- Bootstrap core CSS -->
    <link href="{{ asset('templates/vendors/bootstrap/dist/css/bootstrap.min.css') }}" rel="stylesheet">
    <link href="{{ asset('templates/vendors/font-awesome/css/font-awesome.min.css') }}" rel="stylesheet">
    <link href="{{ asset('templates/vendors/nprogress/nprogress.css') }}" rel="stylesheet">
    <link href="{{ asset('templates/css/custom.min.css') }}" rel="stylesheet">
    <style>
        body.login {
            background: linear-gradient(135deg, #CF9FFF 0%, #e9d6ff 100%);
            min-height: 100vh;
        }

        .login_wrapper {
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
        }

        .login_form {
            background: #fff;
            border-radius: 18px;
            box-shadow: 0 8px 32px 0 rgba(207, 159, 255, 0.25);
            padding: 40px 32px 32px 32px;
            max-width: 400px;
            width: 100%;
        }

        .login_content h1 {
            color: #CF9FFF;
            font-weight: 700;
            margin-bottom: 24px;
        }

        .form-control:focus {
            border-color: #CF9FFF;
            box-shadow: 0 0 0 0.2rem rgba(207, 159, 255, 0.25);
        }

        .btn-success.submit {
            background: #CF9FFF;
            border-color: #CF9FFF;
            color: #fff;
            font-weight: 600;
            border-radius: 8px;
            transition: background 0.2s;
        }

        .btn-success.submit:hover,
        .btn-success.submit:focus {
            background: #a36be6;
            border-color: #a36be6;
            color: #fff;
        }

        .separator h1 {
            color: #CF9FFF;
        }

        .checkbox input[type="checkbox"]:checked+label,
        .checkbox label {
            color: #a36be6;
        }

        .captcha-img {
            border-radius: 6px;
            border: 1px solid #CF9FFF;
        }

        .alert-danger {
            background: #f8e6ff;
            color: #a36be6;
            border-color: #CF9FFF;
        }

        .fa-paw {
            color: #CF9FFF;
        }

        .toggle-password {
            color: #CF9FFF;
        }

        a.btn-default {
            color: #CF9FFF;
            border: 1px solid #CF9FFF;
            border-radius: 8px;
            margin-left: 8px;
            background: #fff;
            transition: background 0.2s, color 0.2s;
        }

        a.btn-default:hover {
            background: #CF9FFF;
            color: #fff;
        }
    </style>
</head>

<body class="login">
    <div>
        <div class="login_wrapper">
            <div class="animate form login_form">
                <section class="login_content">
                    <form method="POST" action="{{ route('login') }}">
                        @csrf

                        <h1>Login</h1>

                        {{-- Error Message --}}
                        @if ($errors->has('loginError'))
                            <div class="alert alert-danger">
                                {{ $errors->first('loginError') }}
                            </div>
                        @endif

                        {{-- Error Captcha --}}
                        @error('captcha')
                            <div class="alert alert-danger">
                                Captcha is not correct, please try again.
                            </div>
                        @enderror

                        {{-- Username or E-mail --}}
                        <div class="form-group">
                            <input type="text" name="login" class="form-control" placeholder="Username or Email"
                                required autocomplete="off" autofocus />
                        </div>

                        {{-- Password --}}
                        <div class="form-group position-relative">
                            <input type="password" name="password" class="form-control pr-5" placeholder="Password"
                                required autocomplete="off" id="password-input" />
                            <i class="fa fa-eye toggle-password" id="toggle-password-icon"
                                style="position: absolute; top: 50%; right: 15px; transform: translateY(-50%); cursor: pointer;"></i>
                        </div>

                        {{-- CAPTCHA --}}
                        @if (!config('captcha.disable'))
                            <div class="form-group row">
                                <div class="col-md-6">
                                    <input type="text" name="captcha" class="form-control"
                                        placeholder="Enter Captcha" required autocomplete="off" />
                                </div>
                                <div class="col-md-6 align-items-center">
                                    <img src="{{ captcha_src() }}" alt="captcha" class="captcha-img"
                                        id="captcha-img" />
                                </div>
                            </div>
                        @endif

                        {{-- Remember Me --}}
                        <div class="form-group">
                            <div class="checkbox">
                                <label>
                                    <input type="checkbox" name="remember" value="1" checked> Remember Me
                                </label>
                            </div>
                        </div>

                        {{-- Login Button --}}
                        <div>
                            <button type="submit" class="btn btn-success submit">Log in</button>
                        </div>

                        <div class="clearfix"></div>

                        <div class="separator">
                            <div>
                                <h1><i class="fa fa-paw"></i> Accounting System</h1>
                                <p>©{{ date('Y') }} All Rights Reserved. Developed by FootPrint Solutions.</p>
                            </div>
                        </div>
                    </form>
                </section>
            </div>
        </div>
    </div>

    <!-- jQuery -->
    <script src="{{ asset('templates/vendors/jquery/dist/jquery.min.js') }}"></script>
    <!-- Bootstrap -->
    <script src="{{ asset('templates/vendors/bootstrap/dist/js/bootstrap.bundle.min.js') }}"></script>
    <!-- NProgress -->
    <script src="{{ asset('templates/vendors/nprogress/nprogress.js') }}"></script>
    <script src="{{ asset('js/common/global-tooltips.js') }}?v={{ time() }}"></script>

    <script>
        $(document).ready(function() {
            $('#toggle-password-icon').on('click', function() {
                const $input = $('#password-input');
                const isPassword = $input.attr('type') === 'password';

                $input.attr('type', isPassword ? 'text' : 'password');
                $(this).toggleClass('fa-eye fa-eye-slash');
            });
        });
    </script>
</body>

</html>
