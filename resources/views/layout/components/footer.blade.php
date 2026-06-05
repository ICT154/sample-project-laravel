<!-- footer content -->
<footer>
    <div class="pull-right">
        Accounting System - Bootstrap Admin Template by <a href="https://colorlib.com">Colorlib</a>
    </div>
    <div class="clearfix"></div>
</footer>
<!-- /footer content -->
</div>
</div>

<!-- jQuery -->
<script src="{{ asset('templates/vendors/jquery/dist/jquery.min.js') }}"></script>
<!-- Bootstrap -->
<script src="{{ asset('templates/vendors/bootstrap/dist/js/bootstrap.bundle.min.js') }}"></script>
<!-- FastClick -->
<script src="{{ asset('templates/vendors/fastclick/lib/fastclick.js') }}"></script>
<!-- NProgress -->
<script src="{{ asset('templates/vendors/nprogress/nprogress.js') }}"></script>

{{-- Datatables JS --}}
<script src="{{ asset('templates/vendors/datatables.net/js/jquery.dataTables.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-bs/js/dataTables.bootstrap.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-buttons/js/dataTables.buttons.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-buttons-bs/js/buttons.bootstrap.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-buttons/js/buttons.flash.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-buttons/js/buttons.html5.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-buttons/js/buttons.print.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-fixedheader/js/dataTables.fixedHeader.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-keytable/js/dataTables.keyTable.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-responsive/js/dataTables.responsive.min.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-responsive-bs/js/responsive.bootstrap.js') }}"></script>
<script src="{{ asset('templates/vendors/datatables.net-scroller/js/dataTables.scroller.min.js') }}"></script>
<script src="{{ asset('templates/vendors/jszip/dist/jszip.min.js') }}"></script>
<script src="{{ asset('templates/vendors/pdfmake/build/pdfmake.min.js') }}"></script>
<script src="{{ asset('templates/vendors/pdfmake/build/vfs_fonts.js') }}"></script>


{{-- jQuery Smart Wizard --}}
<script src="{{ asset('templates/vendors/jQuery-Smart-Wizard/js/jquery.smartWizard.js') }}"></script>

{{-- SweetAlert ( ˶ˆᗜˆ˵ ) --}}
<script src="{{ asset('templates/vendors/sweetalert/sweetalert2.all.min.js') }}"></script>

{{-- Datepicker (◍•ᴗ•◍) ✧  --}}
<script src="https://cdnjs.cloudflare.com/ajax/libs/bootstrap-datepicker/1.10.0/js/bootstrap-datepicker.min.js"
    integrity="sha512-LsnSViqQyaXpD4mBBdRYeP6sRwJiJveh2ZIbW41EBrNmKxgr/LFZIiWT6yr+nycvhvauz8c2nYMhrP80YhG7Cw=="
    crossorigin="anonymous" referrerpolicy="no-referrer"></script>

{{-- DataTable Loader Helper --}}
<script src="{{ asset('js/common/datatable-loader.js') }}?v={{ time() }}"></script>

{{-- Global Tooltips --}}
<script src="{{ asset('js/common/global-tooltips.js') }}?v={{ time() }}"></script>

<!-- Custom Theme Scripts -->
<script src="{{ asset('templates/js/custom.min.js') }}"></script>

<script type="module" src="{{ asset('/js/common/promptForPassword.js') }}?v={{ time() }}"></script>

{{-- Company Selection --}}
<script src="{{ asset('js/layout/components/companySwitcher.js') }}?v={{ time() }}"></script>


<script>
    (function() {
        function ensureWrapperAndOverlay(api) {
            const table = api.table().node();
            const $table = $(table);
            const $wrapper = $table.closest('.dataTables_wrapper');
            if (!$wrapper.parent().hasClass('datatable-loading-wrapper')) {
                $wrapper.wrap('<div class="datatable-loading-wrapper"></div>');
            }

            const $outer = $wrapper.parent('.datatable-loading-wrapper');
            if ($outer.find('.datatable-loading-overlay').length === 0) {
                $outer.append(`
        <div class="datatable-loading-overlay">
          <div class="loading-spinner"></div>
          <div class="loading-text">Loading...</div>
        </div>
      `);
            }

            return $outer.find('.datatable-loading-overlay');
        }

        $(document).on('init.dt', function(_e, settings) {
            const api = new $.fn.dataTable.Api(settings);
            const $overlay = ensureWrapperAndOverlay(api);

            $(api.table().node()).on('processing.dt', function(_e2, _s2, processing) {
                $overlay.toggleClass('active', !!processing);
            });

            $(api.table().node()).on('preXhr.dt', function() {
                $overlay.addClass('active');
            });
            $(api.table().node()).on('xhr.dt', function() {
                $overlay.removeClass('active');
            });

            $(api.table().node()).on('draw.dt', function() {
                $overlay.removeClass('active');
            });
        });
    })();
</script>

<script>
    function applyInputMasking(selector = '.input-numeric-cleave') {
        new Cleave(selector, {
            numeral: true,
            numeralThousandsGroupStyle: "thousand",
            delimiter: ".",
            numeralDecimalMark: ",",
        });
    }

    const originalVal = $.fn.val;

    $.fn.val = function(value) {
        const $el = $(this);
        if (typeof value === 'undefined') {
            if ($el.hasClass('input-numeric-cleave') && $el[0].cleave) {
                return $el[0].cleave.getRawValue();
            }
            return originalVal.call(this);
        }
        $el.each(function() {
            if ($(this).hasClass('input-numeric-cleave') && this.cleave) {
                this.cleave.setRawValue(value);
            } else {
                originalVal.call($(this), value);
            }
        });
        return this;
    };
</script>
@yield('script')

{{-- <script src="https://cdn.jsdelivr.net/npm/autonumeric@4.6.0"></script> --}}
<script src="https://cdn.jsdelivr.net/npm/cleave.js@1/dist/cleave.min.js"></script>

<script>
    window.autoNumericMap = new Map();

    function initAutoNumericInputs(context = document, isDecimal = false) {
        $(context)
            .find("input.formatted-input[data-hidden]")
            .each(function() {
                const $formatted = $(this);
                const el = this;

                if (el._cleaveInstance) return;

                const cleave = new Cleave(el, {
                    numeral: true,
                    numeralDecimalMark: ",",
                    delimiter: ".",
                    numeralDecimalScale: isDecimal ? 2 : 0,
                    numeralThousandsGroupStyle: "thousand",
                });

                el._cleaveInstance = cleave;

                const $hidden = $($formatted.data("hidden"));
                if (!$hidden.length) return;

                if ($hidden.val()) {
                    const val = $hidden.val().replace(".", ",");
                    cleave.setRawValue(val);
                }

                $formatted.on("input change", function() {
                    let raw = cleave.getRawValue().replace(",", ".");
                    if (raw === "" || isNaN(raw)) raw = "0";
                    $hidden.val(raw);
                });

                const observer = new MutationObserver(() => {
                    const val = $hidden.val().replace(".", ",");
                    cleave.setRawValue(val);
                });

                $hidden.on("input change", function() {
                    const val = $(this).val().replace(".", ",");
                    cleave.setRawValue(val);
                });

                observer.observe($hidden[0], {
                    attributes: true,
                    attributeFilter: ["value"],
                });
            });
    }

    $(function() {
        initAutoNumericInputs();
    });
</script>


<script>
    function getSession(key) {
        return new Promise((resolve) => {
            $.ajax({
                url: `/session/get/${key}`,
                method: "GET",
                success: function(response) {
                    if (response.status) {
                        resolve(response.value);
                    } else {
                        resolve(null);
                    }
                },
                error: function() {
                    resolve(null);
                },
            });
        });
    }

    function saveSession(key, value) {
        return new Promise((resolve) => {
            $.ajax({
                url: "/session/save",
                method: "POST",
                headers: {
                    'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content'),
                },
                data: {
                    key: key,
                    value: value,
                },
                success: function(res) {
                    resolve(res.status);
                },
                error: function() {
                    console.log("error");
                    resolve(false);
                },
            });
        });
    }

    function clearSession(prefix) {
        return new Promise((resolve) => {
            $.ajax({
                url: "/session/clear",
                method: "POST",
                headers: {
                    'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content'),
                },
                data: {
                    prefix: prefix
                },
                success: function(res) {
                    resolve(res.status);
                },
                error: function(xhr, status, error) {
                    console.error('AJAX error during session clear:', {
                        status: status,
                        error: error,
                        response: xhr.responseText
                    });
                    resolve(false);
                },
            });
        });
    }
</script>

<script>
    $(function() {
        $(document).on("keydown", function(event) {
            // F3
            if (event.key === "F3") {
                event.preventDefault();

                $("#btn-add-row").click();
            }

            // F10
            if (event.key === "F10") {
                event.preventDefault();

                $("button[type='submit']").click();
            }
        });
    })
</script>


<script>
    $(document).ready(function() {
    const tooltipSelector = '[data-toggle="tooltip"], [data-bs-toggle="tooltip"], .supplier-autocomplete, button, .btn';

    // 1. Matikan total tooltip bawaan yang terpicu karena FOCUS
    $(document).on('focusin focus', tooltipSelector, function(e) {
        // Paksa sembunyikan tooltip bawaan Bootstrap
        if ($(this).data('bs.tooltip')) {
            $(this).tooltip('hide');
        }
        // Paksa sembunyikan jika itu jQuery UI
        if ($(this).data('ui-tooltip')) {
            $(this).uitooltip('close');
        }
        // Hapus fisik elemen sampah yang telanjur ke-render di body
        $('.tooltip, .bs-tooltip-auto, .ui-tooltip').remove();
    });

    // 2. Tambahan safety net: saat tombol diklik, langsung buang fokusnya (hilangkan border)
    $(document).on('click', 'button, .btn, a', function() {
        const $el = $(this);
        
        // Paksa hilangkan border fokus dari tombol
        $el.blur(); 
        
        // Hapus paksa semua elemen tooltip di DOM saat ini juga
        $('.tooltip, .bs-tooltip-auto, .ui-tooltip').remove();

        // Antisipasi jika alert/Swal mengembalikan fokus secara asynchronous setelah modal tutup
        setTimeout(function() {
            $el.blur();
            $('.tooltip, .bs-tooltip-auto, .ui-tooltip').remove();
        }, 100);
        
        setTimeout(function() {
            $el.blur();
            $('.tooltip, .bs-tooltip-auto, .ui-tooltip').remove();
        }, 500); // Cadangan kalau Swal menutupnya agak lambat (ada animasi)
    });
});
</script>

</body>

</html>
