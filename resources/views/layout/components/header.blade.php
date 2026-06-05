<!DOCTYPE html>
<html lang="en">

<head>
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <meta charset="utf-8">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="ERP BASE">
    <meta name="author" content="ERP BASE">
    <meta name="robots" content="noindex, nofollow">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="company-id" content="ALL">

    <title>{{ $title ?? 'Page' }}-Accounting</title>
    <link rel="shortcut icon" href="{{ asset('assets/logo-ril.png') }}">

    <!-- Bootstrap core CSS -->
    <link href="{{ asset('templates/vendors/bootstrap/dist/css/bootstrap.min.css') }}" rel="stylesheet">

    <!-- Font Awesome -->
    <link href="{{ asset('templates/vendors/font-awesome/css/font-awesome.min.css') }}" rel="stylesheet">

    <link href="{{ asset('templates/vendors/nprogress/nprogress.css') }}" rel="stylesheet">
    <link href="{{ asset('templates/css/custom.css') }}?v={{ uniqid() }}" rel="stylesheet">

    {{-- DataTables --}}
    <link rel="stylesheet" href="{{ asset('templates/vendors/datatables.net-bs/css/dataTables.bootstrap.min.css') }}">
    <link rel="stylesheet"
        href="{{ asset('templates/vendors/datatables.net-buttons-bs/css/buttons.bootstrap.min.css') }}">
    <link rel="stylesheet"
        href="{{ asset('templates/vendors/datatables.net-fixedheader-bs/css/fixedHeader.bootstrap.min.css') }}">
    <link rel="stylesheet"
        href="{{ asset('templates/vendors/datatables.net-responsive-bs/css/responsive.bootstrap.min.css') }}">
    <link rel="stylesheet"
        href="{{ asset('templates/vendors/datatables.net-scroller-bs/css/scroller.bootstrap.min.css') }}">

    {{-- SweetAlert ( ˶ˆᗜˆ˵ ) --}}
    <link rel="stylesheet" href="{{ asset('templates/vendors/sweetalert/sweetalert2.min.css') }}">

    {{-- Datepicker (◍•ᴗ•◍) ✧ --}}
    <link rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap-datepicker/1.10.0/css/bootstrap-datepicker.min.css"
        integrity="sha512-34s5cpvaNG3BknEWSuOncX28vz97bRI59UnVtEEpFX536A7BtZSJHsDyFoCl8S7Dt2TPzcrCEoHBGeM4SUBDBw=="
        crossorigin="anonymous" referrerpolicy="no-referrer" />

    {{-- DataTable Loading Spinner --}}
    <link rel="stylesheet" href="{{ asset('css/datatable-loading.css') }}?v={{ time() }}">

    {{-- Multi-Tab Company Switcher Styles --}}
    <style>
        /* Company switcher visual enhancements */
        #companySwitcher {
            border: 2px solid #ddd;
            transition: all 0.3s ease;
            font-weight: 500;
        }

        #companySwitcher:focus {
            border-color: #007bff;
            box-shadow: 0 0 5px rgba(0, 123, 255, 0.3);
        }

        /* Company indicator in navbar */
        .company-indicator {
            display: inline-block;
            padding: 2px 8px;
            margin-left: 5px;
            background: #f8f9fa;
            border: 1px solid #dee2e6;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 600;
            color: #495057;
        }

        .company-indicator.active {
            background: linear-gradient(45deg, #007bff, #0056b3);
            color: white;
            border-color: #007bff;
            animation: pulse 2s infinite;
        }

        @keyframes pulse {
            0% {
                transform: scale(1);
            }

            50% {
                transform: scale(1.05);
            }

            100% {
                transform: scale(1);
            }
        }

        /* Tab identifier in browser title */
        .tab-info {
            position: fixed;
            top: 10px;
            right: 10px;
            background: rgba(0, 0, 0, 0.7);
            color: white;
            padding: 5px 10px;
            border-radius: 15px;
            font-size: 11px;
            z-index: 9999;
            display: none;
        }

        .tab-info.show {
            display: block;
            animation: fadeInOut 3s ease-in-out;
        }

        @keyframes fadeInOut {

            0%,
            100% {
                opacity: 0;
            }

            20%,
            80% {
                opacity: 1;
            }
        }

        /* Company switcher dropdown styling */
        #companySwitcher option {
            padding: 8px 12px;
        }

        #companySwitcher option:checked {
            background: #007bff;
            color: white;
        }

        /* Responsive indicator */
        @media (max-width: 768px) {
            .company-indicator {
                font-size: 10px;
                padding: 1px 6px;
            }
        }

        .dataTables_wrapper .dataTables_paginate .pagination>li>a {
            display: inline-block;
            padding: .375rem .75rem;
            margin-left: .25rem;
            border: 1px solid #dee2e6;
            border-radius: .375rem;
            text-decoration: none;
            color: #0d6efd;
            background: #fff;
        }

        .dataTables_wrapper .dataTables_paginate .pagination>li:not(.active):not(.disabled)>a:hover {
            background: rgba(13, 110, 253, .12);
        }

        .dataTables_wrapper .dataTables_paginate .pagination>li.active>a {
            background: #0d6efd !important;
            border-color: #0d6efd !important;
            color: #fff !important;
            font-weight: 700;
            box-shadow: 0 0 0 .25rem rgba(13, 110, 253, .25);
        }

        /* Disabled */
        .dataTables_wrapper .dataTables_paginate .pagination>li.disabled>a {
            color: #6c757d !important;
            background: #f8f9fa !important;
            cursor: not-allowed;
            opacity: .8;
        }

        .dt-loading-overlay {
            position: absolute;
            inset: 0;
            background: rgba(255, 255, 255, .65);
            display: none;
            align-items: center;
            justify-content: center;
            z-index: 10;
            backdrop-filter: blur(1px);
        }

        .dataTables_wrapper {
            position: relative;
        }
    </style>

    {{-- Custom CSS --}}

    {{-- Custom link CSS --}}
    @yield('link')

    <style>
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@500&display=swap');

        * {
            font-family: "IBM Plex Sans Arabic", sans-serif;
            font-weight: 500;
            font-style: normal;
        }

        #sidebar-menu {
            overflow-y: auto;
            height: calc(100vh - 150px);
            padding-bottom: 20px;
            margin-bottom: 20px;
        }
    </style>
</head>
