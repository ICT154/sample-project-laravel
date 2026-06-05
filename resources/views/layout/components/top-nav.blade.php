<div class="top_nav">
    <div class="nav_menu">
        <div class="nav toggle">
            <a id="menu_toggle"><i class="fa fa-bars"></i></a>
        </div>
        <nav class="navbar-nav ml-auto">
            <ul class="navbar-right d-flex align-items-center justify-content-between">
                <li class="nav-item mr-3">

                </li>
                <li class="nav-item dropdown d-flex">

                    @if (session('company_flash'))
                        <div class="alert alert-success alert-dismissible fade show mb-0 mr-3 " role="alert"
                            style="min-width: 200px;">
                            {{ session('company_flash') }}
                        </div>
                    @endif

                    <select id="companySwitcher" class="form-control form-control-sm w-auto d-inline-block mr-3">
                        <option value="ALL">All Companies</option>
                        @foreach (session('company', []) as $company)
                            <option value="{{ $company->id }}">{{ $company->name }} - {{ $company->source_id }}
                            </option>
                        @endforeach
                    </select>

                    <a href="#" class="user-profile dropdown-toggle d-flex align-items-center" id="navbarDropdown"
                        data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                        <img src="{{ asset('templates/images/img.jpg') }}" alt="" class="rounded-circle"
                            width="30" height="30">
                        <span class="ml-2">{{ auth()->user()->name }}</span>
                    </a>
                    <div class="dropdown-menu dropdown-menu-right" aria-labelledby="navbarDropdown">
                        <a class="dropdown-item" href="{{ route('user.change-password') }}">Change Password</a>
                        <a class="dropdown-item" href="{{ route('logout') }}"
                            onclick="event.preventDefault(); document.getElementById('logout-form').submit();">
                            <i class="fa fa-sign-out-alt mr-2"></i>Log Out
                        </a>
                        <form id="logout-form" action="{{ route('logout') }}" method="POST" style="display: none;">
                            @csrf
                        </form>
                    </div>

                    {{-- Theme & Text Color Dropdown --}}
                    <div class="nav-item dropdown ml-3">
                        <a href="#" class="nav-link dropdown-toggle d-flex align-items-center" id="colorDropdown"
                            data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                            <i class="fa fa-paint-brush"></i>
                            <span class="ml-1">Theme</span>
                        </a>
                        <div class="dropdown-menu dropdown-menu-right p-3" aria-labelledby="colorDropdown"
                            style="min-width: 220px;">

                            <div class="form-group mb-2 d-flex align-items-center">
                                <label for="themeColorPicker" class="mb-0 mr-2" style="min-width: 90px;">Theme
                                    Color:</label>
                                <input type="color" id="themeColorPicker" class="form-control form-control-sm p-0"
                                    style="width: 36px; height: 32px; border: none; background: transparent; cursor: pointer;">
                            </div>

                            <div class="form-group d-flex align-items-center mb-0">
                                <label for="textColorPicker" class="mb-0 mr-2" style="min-width: 90px;">Text
                                    Color:</label>
                                <input type="color" id="textColorPicker" class="form-control form-control-sm p-0"
                                    style="width: 36px; height: 32px; border: none; background: transparent; cursor: pointer;">
                            </div>
                        </div>
                    </div>

                    <script>
                        document.addEventListener('DOMContentLoaded', function() {
                            const colorPicker = document.getElementById('themeColorPicker');
                            const leftCol = document.querySelector('.left_col.scroll-view');
                            const siteTitle = document.querySelector('.site_title');
                            const navTitle = document.querySelector('.navbar.nav_title');
                            const activeMenuItem = document.querySelector('.nav.side-menu > li.active > a');
                            const savedColor = localStorage.getItem('themeColor') || '#CF9FFF';


                            colorPicker.value = savedColor;
                            if (leftCol) {
                                leftCol.style.backgroundColor = savedColor;
                            }

                            if (siteTitle) {
                                siteTitle.style.backgroundColor = savedColor;
                            }

                            if (navTitle) {
                                navTitle.style.backgroundColor = savedColor;
                            }

                            if (activeMenuItem) {
                                activeMenuItem.style.backgroundColor = savedColor;
                            }

                            colorPicker.addEventListener('input', function() {
                                if (leftCol) {
                                    leftCol.style.backgroundColor = this.value;
                                }
                                if (siteTitle) {
                                    siteTitle.style.backgroundColor = this.value;
                                }
                                if (navTitle) {
                                    navTitle.style.backgroundColor = this.value;
                                }
                                if (activeMenuItem) {
                                    activeMenuItem.style.backgroundColor = this.value;
                                }
                                localStorage.setItem('themeColor', this.value);
                            });

                            const textColorPicker = document.getElementById('textColorPicker');
                            const textCustomColor = document.querySelectorAll('.text-custom-color');
                            const savedTextColor = localStorage.getItem('textColor') || '#000000';
                            textColorPicker.value = savedTextColor;
                            if (leftCol) {
                                leftCol.style.color = savedTextColor;
                            }
                            textCustomColor.forEach(element => {
                                element.style.color = savedTextColor;
                            });

                            textColorPicker.addEventListener('input', function() {
                                if (leftCol) {
                                    leftCol.style.color = this.value;
                                }
                                textCustomColor.forEach(element => {
                                    element.style.color = this.value;
                                });
                                localStorage.setItem('textColor', this.value);
                            });
                        });
                    </script>
                    <style>
                        .theme-color-picker label,
                        .text-color-picker label {
                            font-size: 0.95rem;
                            font-weight: 500;
                        }
                    </style>
                </li>
            </ul>
        </nav>
    </div>
</div>
