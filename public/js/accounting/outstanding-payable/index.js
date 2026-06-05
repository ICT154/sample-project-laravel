$(document).ready(function () {
    $('#btn-print').on('click', function () {
        var filter = $('#date').val();
        var supplierid = $('#supplier-id').val();

        if (filter === '') {
            swal.fire({
                title: 'Warning',
                text: 'Filter tidak boleh kosong.',
                icon: 'warning',
                confirmButtonText: 'OK'
            });
            return;
        }

        if (supplierid === '') {
            supplierid = 0;
        }

        var url = `/accounting/outstanding-payable/print/${filter}/${supplierid}`;
        window.open(url, '_blank');

    });


    $('#btn-export-excel').on('click', function () {
        var filter = $('#date').val();
        var supplierid = $('#supplier-id').val();

        if (filter === '') {
            swal.fire({
                title: 'Warning',
                text: 'Filter tidak boleh kosong.',
                icon: 'warning',
                confirmButtonText: 'OK'
            });
            return;
        }

        if (supplierid === '') {
            supplierid = 0;
        }

        var url = `/accounting/outstanding-payable/excel/${filter}/${supplierid}`;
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