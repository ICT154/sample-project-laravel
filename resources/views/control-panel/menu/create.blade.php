@extends('layout.main')

@section('link')
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"
        integrity="sha512-Evv84Mr4kqVGRNSgIGL/F/aIDqQb7xQ2vcrdIwxfjThSH8CSR7PBEakCr51Ck+w+/U6swU2Im1vVX0SVk9ABhg=="
        crossorigin="anonymous" referrerpolicy="no-referrer" />
    <link rel="stylesheet"
        href="{{ asset('templates/vendors/bootstrap-iconpicker/dist/css/bootstrap-iconpicker.min.css') }}" />
@endsection

@section('content')
    <div class="x_panel">
        <div class="x_title">
            <h2>
                @isset($menu)
                    Edit
                @else
                    Create New
                @endisset
                Menu
            </h2>
            <div class="clearfix"></div>
        </div>

        <div class="x_content">
            <form class="form-horizontal form-label-left" method="POST"
                action="{{ isset($menu) ? route('menu.update', ['menu' => Crypt::encryptString($menu->id)]) : route('menu.store') }}">

                @csrf

                @isset($menu)
                    @method('PUT')
                @endisset

                {{-- Name --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="name">Name <span
                            class="required">*</span></label>
                    <div class="col-md-7">
                        <input type="text" name="name" id="name" required class="form-control col-md-7"
                            placeholder="Enter menu name"
                            @isset($menu) value="{{ $menu->name }}" @endisset>
                    </div>
                </div>

                {{-- Abbreviation --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="abbreviation">Abbreviation (Singkatan)</label>
                    <div class="col-md-7">
                        <input type="text" name="abbreviation" id="abbreviation" class="form-control col-md-7"
                            placeholder="Enter menu abbreviation"
                            @isset($menu) value="{{ $menu->abbreviation }}" @endisset>
                    </div>
                </div>

                {{-- Icon --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="icon">Icon</label>
                    <div class="col-md-7">
                        <div class="input-group">
                            <input type="text" name="icon" id="icon" class="form-control col-md-7"
                                placeholder="Enter menu icon"
                                @isset($menu) value="{{ $menu->icon }}" @endisset>
                            <span class="input-group-btn">
                                <div role="iconpicker"></div>
                            </span>
                        </div>
                    </div>
                </div>

                {{-- URL --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="url">URL <span
                            class="required">*</span></label>
                    <div class="col-md-7">
                        <input type="text" name="url" id="url" required class="form-control col-md-7"
                            placeholder="Enter menu URL"
                            @isset($menu) value="{{ $menu->url }}" @endisset>
                    </div>
                </div>

                {{-- Parent ID --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="parent_id">Parent ID</label>
                    <div class="col-md-7">
                        <select name="parent_id" id="parent_id" class="form-control col-md-7">
                            <option value="">Select Parent</option>
                            <option value="0" @empty($menu) selected @endempty>
                                No Parent
                            </option>
                            @foreach ($parents as $parent)
                                <option value="{{ $parent->id }}"
                                    @isset($menu) {{ $menu->parent_id == $parent->id ? 'selected' : '' }} @endisset>
                                    {{ $parent->name }}
                                </option>
                            @endforeach
                        </select>
                    </div>
                </div>

                {{-- Position Parent --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="position_parent">Position Parent</label>
                    <div class="col-md-7">
                        <input type="number" name="position_parent" id="position_parent" class="form-control col-md-7"
                            placeholder="Enter position parent"
                            @isset($menu) value="{{ $menu->position_parent }}" @endisset>
                    </div>
                </div>

                {{-- Position Child --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="position_child">Position Child</label>
                    <div class="col-md-7">
                        <input type="number" name="position_child" id="position_child" class="form-control col-md-7"
                            placeholder="Enter position child"
                            @isset($menu) value="{{ $menu->position_child }}" @endisset>
                    </div>
                </div>

                {{-- Is Active --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="is_active">Is Active <span
                            class="required">*</span></label>
                    <div class="col-md-7">
                        <select name="is_active" id="is_active" required class="form-control col-md-7">
                            <option value="1"
                                @isset($menu) {{ $menu->is_active ? 'selected' : '' }} @endisset>Yes
                            </option>
                            <option value="0"
                                @isset($menu) {{ !$menu->is_active ? 'selected' : '' }} @endisset>No
                            </option>
                        </select>
                    </div>
                </div>

                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="separator_title_above">Separator Title Above
                    </label>
                    <div class="col-md-7">
                        <input type="text" name="separator_title_above" id="separator_title_above"
                            class="form-control col-md-7" placeholder="Enter separator title above"
                            @isset($menu) value="{{ $menu->separator_title_above }}" @endisset>
                    </div>
                </div>

                {{-- Note --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="note">Note</label>
                    <div class="col-md-7">
                        <textarea name="note" id="note" class="form-control col-md-7" placeholder="Enter note regarding menu">{{ isset($menu) ? trim($menu->note) : '' }}</textarea>
                    </div>
                </div>

                {{-- Licence --}}
                <div class="form-group row">
                    <label class="control-label offset-md-2 col-md-2" for="licence">Licence</label>
                    <div class="col-md-7">
                        <textarea name="licence" id="licence" class="form-control col-md-7" placeholder="Enter licence">{{ isset($menu) ? trim($menu->licence) : '' }}</textarea>
                    </div>
                </div>

                <div class="ln_solid"></div>
                <div class="item form-group">
                    <div class="col-md-6 col-sm-6 offset-md-4">
                        <button type="submit" class="btn btn-success">
                            @isset($menu)
                                Update
                            @else
                                Create
                            @endisset Menu
                        </button>
                        <button class="btn btn-danger" type="button" id="btn-cancel">Cancel</button>
                    </div>
                </div>
            </form>
        </div>
    </div>
@endsection

@section('script')
    <script src="{{ asset('templates/vendors/bootstrap-iconpicker/dist/js/bootstrap-iconpicker.bundle.min.js') }}">
    </script>
    <script src="{{ asset('js/control-panel/menu/create.js') }}"></script>
@endsection
