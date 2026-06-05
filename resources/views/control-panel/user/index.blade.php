@extends('layout.main')

@section('content')
    {{-- Filter --}}
    <div class="x_panel">
        <div class="x_title form-label-left input_mask">
            <h2>Filter</h2>
            <div class="clearfix"></div>
        </div>

        <div class="x_content">
            <div class="form-group row">
                <label class="col-form-label col-md-2 col-sm-2">Filter</label>
                <div class="col-md-4 col-sm-4">
                    <input type="text" class="form-control" placeholder="Search by name, username, e-mail" name="textfilter"
                        id="textfilter">
                </div>
            </div>

            <div class="clearfix"></div>

            <div class="form-group row mt-1">
                <div class="offset-md-2 col-md-4 col-sm-4">
                    <button class="btn btn-primary" name="btn-search" id="btn-search"><i class="fa fa-search"></i>
                        Search</button>
                    <button class="btn btn-danger" name="btn-reset" id="btn-reset"><i class="fa fa-refresh"></i>
                        Reset</button>
                </div>
            </div>
        </div>
    </div>

    {{-- Table --}}
    <div class="x_panel">
        <div class="x_title">
            <h2>Data Table</h2>

            <ul class="nav navbar-right panel_toolbox">
                <button class="btn btn-sm btn-success ml-2" id="btn-add-user"><i class="fa fa-plus"></i> Add New
                    User</button>
            </ul>
            <div class="clearfix"></div>
        </div>

        <div class="x_content">
            <div class="card-box table-responsive">
                <table id="table-user" class="table table-striped table-bordered w-100">
                    <thead>
                        <tr>
                            <th width="5%" class="text-center">No</th>
                            <th width="15%" class="text-center">Actions</th>
                            <th>Name</th>
                            <th>Username</th>
                            <th>E-mail</th>
                            {{-- <th width="10%" class="text-center">Status</th> --}}
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </div>
        </div>
    </div>
@endsection

@section('script')
    <script src="{{ asset('js/control-panel/user/index.js') }}?v={{ time() }}"></script>
@endsection
