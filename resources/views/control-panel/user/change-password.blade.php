@extends('layout.main')

@section('content')
    <div class="x_panel">
        <div class="x_title">
            <h2>
                Change Password
            </h2>
            <div class="clearfix"></div>
        </div>

        <div class="x_content">
            <form class="form-horizontal form-label-left" method="POST" action="{{ route('user.update-password') }}">

                @csrf

                <div class="alert alert-primary" role="alert">
                    Upon changing your password, you will be automatically logged out.
                </div>

                {{-- Current Password --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="currentpassword">Current Password <span
                            class="required">*</span></label>
                    <div class="col-md-7">
                        <input type="text" name="currentpassword" id="currentpassword" required
                            class="form-control col-md-7" placeholder="Enter your current password">
                    </div>
                </div>

                {{-- New Password --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="newpassword">New Password <span
                            class="required">*</span></label>
                    <div class="col-md-7">
                        <input type="text" name="newpassword" id="newpassword" required class="form-control col-md-7"
                            placeholder="Enter your new password">
                    </div>
                </div>

                {{-- Current Password --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="reentercurrentpassword">Re-enter New Password
                        <span class="required">*</span></label>
                    <div class="col-md-7">
                        <input type="text" name="reentercurrentpassword" id="reentercurrentpassword" required
                            class="form-control col-md-7" placeholder="Re-enter your mew password">
                    </div>
                </div>

                <div class="ln_solid"></div>
                <div class="item form-group">
                    <div class="col-md-6 col-sm-6 offset-md-4">
                        <button type="submit" class="btn btn-success">
                            Change Password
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
