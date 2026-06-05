@extends('layout.main')

@section('content')
    <div class="container mt-4">
        @if (session('success'))
            <div class="alert alert-success" role="alert">
                <h4 class="alert-heading">Success</h4>
                <p>{{ session('success') }}</p>
            </div>
        @endif

        @if (session('error'))
            <div class="alert alert-danger" role="alert">
                <h4 class="alert-heading">Error</h4>
                <p>{{ session('error') }}</p>
            </div>
        @endif

        <h2>Transaction Forms</h2>
        <table class="table table-bordered" id="formsTable">
            <thead>
                <tr>
                    <th>#</th>
                    <th>For</th>
                    <th>COA - Debit</th>
                    <th>COA - Credit</th>
                    <th>Action</th>
                </tr>
            </thead>
            <tbody id="formRows">
                @foreach ($accountSettings as $index => $setting)
                    <tr>
                        <td>{{ $index + 1 }}</td>
                        <td>
                            <input type="hidden" class="row-id" value="{{ $setting->id }}">
                            <input type="text" class="form-control form-name" value="{{ $setting->name }}">
                        </td>
                        <td>
                            <input type="hidden" class="coa-id-debit" value="{{ $setting->debit_chart_of_account_id }}">
                            <input type="text" class="form-control coa-input-debit"
                                value="{{ $setting->debitAccount->number . ' - ' . $setting->debitAccount->name ?? '' }}"
                                placeholder="Debit COA">
                        </td>
                        <td>
                            <input type="hidden" class="coa-id-credit" value="{{ $setting->credit_chart_of_account_id }}">
                            <input type="text" class="form-control coa-input-credit"
                                value="{{ $setting->creditAccount->number . ' - ' . $setting->creditAccount->name ?? '' }}"
                                placeholder="Credit COA">
                        </td>
                        <td>
                            <button class="btn btn-danger remove-row">Remove</button>
                        </td>
                    </tr>
                @endforeach
            </tbody>

        </table>

        <button class="btn btn-primary" id="addRow">Add Row ( F3 )</button>
        <button class="btn btn-success mt-2" id="saveRows">Save</button>
    </div>
@endsection

@section('script')
    <script>
        const csrfToken = "{{ csrf_token() }}";
        const saveAccountRoute = "{{ route('account.save') }}";
        const coaAutocompleteRoute = "{{ route('chart-of-account.getAutocomplete') }}";
    </script>
    <script src="/js/common/autocomplete.js"></script>
    <script src="https://code.jquery.com/ui/1.13.0/jquery-ui.min.js"></script>
    <script src="{{ asset('js/control-panel/account/index.js') }}?v={{ time() }}"></script>
@endsection
