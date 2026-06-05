<div id="sidebar-menu" class="main_menu_side hidden-print main_menu">
    {{-- Menu Search --}}
    <form autocomplete="off">
        <input type="text" class="form-control w-75 mx-auto mb-3" id="search-menu" placeholder="Search menu">
    </form>

    {{-- Menu List --}}
    <div class="menu_section">
        <ul class="nav side-menu" id="nav-menu-list">
            <li>
                <a class="text-custom-color" href="/"><i class="fa fa-home"></i> Home </a>
            </li>

            @foreach ($menus as $menu)
                <li>
                    <a class="text-custom-color"><i class="fa fa-{{ $menu->icon }}"></i> {{ $menu->name }} <span
                            class="fa fa-chevron-down"></span></a>

                    {{-- Children --}}
                    <ul class="nav child_menu">
                        @foreach ($menu->children as $child)
                            @if ($child->separator_title_above)
                                <h5 class="ml-3">{{ $child->separator_title_above }}</h5>
                            @endif

                            <li>
    <a class="text-custom-color" href="{{ $child->url }}">
        {{ $child->name }}
        @if($child->abbreviation)
            ({{ $child->abbreviation }})
        @endif
    </a>
</li>
                        @endforeach
                    </ul>
                </li>
            @endforeach
        </ul>
    </div>
</div>

<script src="{{ asset('js/layout/components/sidebar.js') }}"></script>
