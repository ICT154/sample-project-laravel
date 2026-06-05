@extends('layout.main')

@section('content')
    <div class="x_panel">
        <div class="x_title">
            <h2>
                @isset($profile)
                    Edit
                @else
                    Create New
                @endisset
                User
            </h2>
            <div class="clearfix"></div>
        </div>

        <div class="x_content">
            <form class="form-horizontal form-label-left" method="POST"
                action="{{ isset($profile) ? route('user.update', ['user' => $profile->id]) : route('user.store') }}">

                @csrf

                @isset($profile)
                    @method('PUT')
                @endisset

                @if (!isset($profile))
                    <div class="alert alert-primary" role="alert">
                        The default password for each new user is '<span class="font-weight-bold">password</span>'. New users
                        are strongly advised to change their password as soon as possible.
                    </div>
                @endif

                {{-- Name --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="name">Name <span
                            class="required">*</span></label>
                    <div class="col-md-7">
                        <input type="text" name="name" id="name" required class="form-control col-md-7"
                            placeholder="Enter user name"
                            @isset($profile) value="{{ $profile->name }}" @endisset>
                    </div>
                </div>

                {{-- Username --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="address">Username <span
                            class="required">*</span></label>
                    <div class="col-md-7">
                        <input type="text" name="username" id="username" required class="form-control col-md-7"
                            placeholder="Enter username"
                            @isset($profile) value="{{ $profile->username }}" @endisset>
                    </div>
                </div>

                {{-- Email --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="phone-number">E-mail <span
                            class="required">*</span></label>
                    <div class="col-md-7">
                        <input type="text" name="email" id="email" required class="form-control col-md-7"
                            placeholder="Enter user e-mail"
                            @isset($profile) value="{{ $profile->email }}" @endisset>
                    </div>
                </div>

                <div class="ln_solid"></div>
                <div class="item form-group">
                    <div class="col-md-6 col-sm-6 offset-md-4">
                        <button type="submit" class="btn btn-success">
                            @isset($profile)
                                Update
                            @else
                                Create
                            @endisset User
                        </button>
                        <button class="btn btn-danger" type="button" id="btn-cancel">Cancel</button>
                    </div>
                </div>
            </form>
        </div>
    </div>
@endsection

@section('script')
    <script>
        $(document).ready(function() {
            $('#btn-cancel').click(function() {
                window.close();
            });
        });
    </script>
@endsection
