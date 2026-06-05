@include('layout.components.header')

<body class="nav-md">
    <div class="container body">
        <div class="main_container">
            <div class="col-md-3 left_col menu_fixed">
                <div class="left_col scroll-view" style="background-color: #E1BEEB;">

                    <div class="navbar nav_title" style="border: 0; background:#E1BEEB;">
                        <a href="index.html" class="site_title" style="font-size: 18px; background-color:#E1BEEB;"><i
                                class="fa fa-paw"></i>
                            <span>Accounting System
                            </span></a>
                    </div>

                    <div class="clearfix"></div>

                    {{-- Menu Profile --}}
                    <div class="profile clearfix">
                        <div class="profile_pic">
                            <img src="{{ asset('templates/images/img.jpg') }}" alt="..."
                                class="img-circle profile_img">
                        </div>
                        <div class="profile_info">
                            <span>Welcome,</span>
                            <h2>{{ auth()->user()->name }}</h2>
                        </div>
                        <div class="clearfix"></div>
                    </div>
                    {{-- End of Menu Profile --}}

                    <br />

                    {{-- Sidebar --}}
                    @include('layout.components.sidebar')

                    {{-- Footer --}}
                    {{-- @include('layout.components.footer-button') --}}
                </div>
            </div>

            {{-- Top Navigation --}}
            @include('layout.components.top-nav')

            {{-- Content --}}
            <div class="right_col" role="main">
                {{-- Breadcrumb --}}
                <div class="page-title">
                    <div class="title_left">
                        <h4 class="my-1">{{ $title }} <span id="company-name-title"></span></h4>
                        <h6>
                            @foreach ($breadcrumbs as $url => $breadcrumb)
                                @if ($loop->last)
                                    <span>{{ $breadcrumb }}</span>
                                @else
                                    <a href="{{ $url }}">{{ $breadcrumb }}</a> &raquo;
                                @endif
                            @endforeach
                        </h6>

                    </div>
                </div>

                {{-- Space --}}
                <div class="clearfix"></div>

                {{-- Content --}}
                @yield('content')
            </div>
            {{-- End of Content --}}

            @include('layout.components.footer')
