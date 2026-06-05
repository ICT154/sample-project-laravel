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

        var url = `/accounting/ar-balance/print/${filter}`;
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

        var url = `/accounting/ar-balance/excel/${filter}`;
        window.open(url, '_blank');
    });
});

$(function () {
    $("#customer").initializeAutocomplete(
        "/master-data/customer/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#customer-id").val(item.value);
            $("#customer-id").trigger("change");
        }
    );
});