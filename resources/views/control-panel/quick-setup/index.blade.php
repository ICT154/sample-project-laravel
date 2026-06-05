@extends('layout.main')

@section('content')
    <div id="wizard_verticle" class="form_wizard wizard_verticle">
        <ul class="list-unstyled wizard_steps">
            {{-- 1. Company Profile --}}
            <li>
                <a href="#step-11">
                    <span class="step_no">1</span>
                </a>
            </li>

            {{-- 2. Import Customer, Supplier, Item, Employee --}}
            <li>
                <a href="#step-22">
                    <span class="step_no">2</span>
                </a>
            </li>

            {{-- 3. Set Up Tax --}}
            <li>
                <a href="#step-33">
                    <span class="step_no">3</span>
                </a>
            </li>
        </ul>

        <form action="{{ route('quick-setup.store') }}" method="POST">
            @csrf

            @include('control-panel.quick-setup.components.wizard-step-1')
            @include('control-panel.quick-setup.components.wizard-step-2')
            @include('control-panel.quick-setup.components.wizard-step-3')
        </form>
    </div>
@endsection

@section('script')
@endsection
