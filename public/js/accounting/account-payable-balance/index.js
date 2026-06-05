$(document).ready(function () {
    $('#btn-print').on('click', function () {
        var filter = $('#date').val();

        if (filter === '') {
            swal.fire({
                title: 'Warning',
                text: 'Filter tidak boleh kosong.',
                icon: 'warning',
                confirmButtonText: 'OK'
            });
            return;
        }

        var url = `/accounting/ap-balance/print/${filter}`;
        window.open(url, '_blank');

    });


    $('#btn-export-excel').on('click', function () {
        var filter = $('#date').val();

        if (filter === '') {
            swal.fire({
                title: 'Warning',
                text: 'Filter tidak boleh kosong.',
                icon: 'warning',
                confirmButtonText: 'OK'
            });
            return;
        }

        var url = `/accounting/ap-balance/excel/${filter}`;
        window.open(url, '_blank');
    });
});

$(function () {
    $("#supplier").initializeAutocomplete(
        "/master-data/supplier/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#supplier-id").val(item.value);
            $("#supplier-id").trigger("change");
        }
    );
});