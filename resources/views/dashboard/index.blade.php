@extends('layout.main')

@section('content')
    <div class="alert alert-primary mt-2" role="alert">
        <h4 class="alert-heading">Welcome Back!</h4>
        <p>Hello, and welcome to your Dashboard!</p>
    </div>

    <div class="row g-4 mt-4">
        <div class="col-md-6">
            <div class="card shadow-sm h-100">
                <div class="card-header bg-white fw-bold">
                    Sales Orders
                </div>
                <div class="card-body">
                    <canvas id="sales-order-chart" style="width:100%;height:220px;"></canvas>
                </div>
            </div>
        </div>
        <div class="col-md-6">
            <div class="card shadow-sm h-100">
                <div class="card-header bg-white fw-bold">
                    Purchase Orders
                </div>
                <div class="card-body">
                    <canvas id="purchase-order-chart" style="width:100%;height:220px;"></canvas>
                </div>
            </div>
        </div>
    </div>
@endsection

@section('script')
    <script src="https://cdn.jsdelivr.net/npm/chart.js@2.9.4"></script>
@endsection
