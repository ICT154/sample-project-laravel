@extends('layout.main')

@section('content')
    {{-- Filter --}}
    <div class="x_panel">
        <div class="x_title form-label-left input_mask">
            <h2>Filter</h2>
            <div class="clearfix"></div>
        </div>

        <div class="x_content">
            <div class="form-group row mt-1">
                {{-- Date --}}
                <label class="col-form-label col-md-2 col-sm-2">Date</label>
                <div class="col-md-2 col-sm-2">
                    <input type="date" class="form-control" name="date_from" id="date_from" placeholder="From">
                </div>
                <div class="col-md-2 col-sm-2">
                    <input type="date" class="form-control" name="date_to" id="date_to" placeholder="To">
                </div>

                {{-- User --}}
                <label class="col-form-label col-md-2 col-sm-2">User</label>
                <div class="col-md-4 col-sm-4">
                    <input type="text" class="form-control" placeholder="Search by user" name="userfilter"
                        id="userfilter">
                </div>
            </div>

            <div class="form-group row mt-1">
                {{-- Column --}}
                <label class="col-form-label col-md-2 col-sm-2">Changed Column(s)</label>
                <div class="col-md-4 col-sm-4">
                    <input type="text" class="form-control" placeholder="e.g. status,debit,account_name"
                        name="columnfilter" id="columnfilter">
                </div>

                {{-- Model --}}
                <label class="col-form-label col-md-2 col-sm-2">Model</label>
                <div class="col-md-4 col-sm-4">
                    <select class="form-control" name="modelfilter" id="modelfilter">
                        <option value="">Select Model</option>
                        <option value="Chart of Account">Chart of Account</option>
                        <option value="Account Payable">Account Payable</option>
                        <option value="Account Receivable">Account Receivable</option>
                        <option value="CB Receipt">CB Receipt</option>
                        <option value="CB Expense">CB Expense</option>
                        <option value="Account Mutation">Account Mutation</option>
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
            <div class="clearfix"></div>
        </div>

        <div class="x_content">
            <div class="card-box table-responsive">
                <table id="table-audit" class="table table-striped table-bordered w-100">
                    <thead>
                        <tr>
                            <th width="5%" class="text-center">No</th>
                            <th>Date</th>
                            <th>Event</th>
                            <th>Model</th>
                            <th>User</th>
                            <th>Changes</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                </table>
            </div>
        </div>
    </div>
@endsection

@section('script')
    <script src="{{ asset('js/control-panel/audit/index.js?v=' . time()) }}"></script>
@endsection
