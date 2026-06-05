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
                    <input type="text" class="form-control" placeholder="Search by name" name="textfilter" id="textfilter">
                </div>

                <label class="col-form-label col-md-2 col-sm-2">Status</label>
                <div class="col-md-4 col-sm-4">
                    <select class="form-control" name="filter" id="filter">
                        <option value="">All</option>
                        <option value="1">Active</option>
                        <option value="0">Inactive</option>
                    </select>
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
                <button class="btn btn-sm btn-success ml-2" id="btn-add-menu"><i class="fa fa-plus"></i> Add New
                    Menu</button>
            </ul>
            <div class="clearfix"></div>
        </div>

        <div class="x_content">
            <div class="card-box table-responsive">
                <table id="table-menu" class="table table-striped table-bordered w-100">
                    <thead>
                        <tr>
                            <th width="5%" class="text-center">No</th>
                            <th width="15%" class="text-center">Actions</th>
                            <th>Name</th>
                            <th>Icon</th>
                            <th>Url</th>
                            <th>Parent</th>
                            <th>Separator Title Above</th>
                            <th>Position Parent</th>
                            <th>Position Child</th>
                            <th>Licence</th>
                            <th>Valid Until</th>
                            <th width="10%" class="text-center">Status</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </div>
        </div>
    </div>

    <!-- Modal Licence -->
    <div class="modal fade" id="modal-licence" tabindex="-1" role="dialog" aria-labelledby="modalLicenceLabel"
        aria-hidden="true">
        <div class="modal-dialog" role="document">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title" id="modalLicenceLabel">Licence Details</h5>
                    <button type="button" class="close" data-dismiss="modal" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>
                <div class="modal-body">
                    <form id="form-licence" method="post">
                        <div class="form-group">
                            <label for="licence">Licence</label>
                            <input type="text" class="form-control" id="licence" name="licence" readonly>
                        </div>
                        <hr>
                        <div class="form-group">
                            <label for="end">Valid Until</label>
                            <input type="date" class="form-control" id="end" name="end" required>
                        </div>

                        <input type="hidden" name="id" id="id">

                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
                    <button type="submit" class="btn btn-primary" id="save-licence">Save changes</button>
                </div>
                </form>
            </div>
        </div>
    </div>
@endsection

@section('script')
    <script src="{{ asset('js/control-panel/menu/index.js?v=' . time()) }}"></script>
@endsection
