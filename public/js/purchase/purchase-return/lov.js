$(function () {
    const url = window.location.href;
    const segments = url.split("/");
    const supplierId = segments[segments.length - 1];

    $("#table-purchase-invoice").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: `/purchase/purchase-return/lov/${supplierId}/data`,
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.filter = $("#filter").val();
                data.textfilter = $("#textfilter").val();
            },
        },
        columns: [
            {
                data: "checkbox",
                name: "checkbox",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
            {
                data: "DT_RowIndex",
                name: "DT_RowIndex",
                className: "text-center",
                orderable: false,
                searchable: false,
            },
            {
                data: "purchase_invoice_number",
                name: "purchase_invoice_number",
            },
            { data: "item_name", name: "item_name" },
            { data: "item_price", name: "item_price", className: "text-right" },
            { data: "quantity", name: "quantity", className: "text-right" },
            { data: "total", name: "total", className: "text-right" },
        ],
    });

    $("#btn-add-purchase-return").on("click", function () {
        let selectedItems = [];

        Swal.fire({
            title: "Please wait...",
            text: "Adding selected items.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        $(".checkbox-purchase-invoice:checked").each(function () {
            selectedItems.push($(this).val());
        });

        if (selectedItems.length === 0) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select at least an item.",
            });
            return;
        }

        $.ajax({
            url: "/purchase/purchase-return/lov/store",
            type: "PUT",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: { selectedItems: selectedItems },
            success: function (response) {
                Swal.fire({
                    icon: "success",
                    title: "Success",
                    text: "Items added successfully.",
                });

                if (window.opener && !window.opener.closed) {
                    window.opener.refreshTabel();
                    window.close();
                }
            },
            error: function (error) {
                Swal.fire({
                    icon: "warning",
                    title: "Oops...",
                    text: "Failed to add items.",
                });
                console.error(error);
            },
        });
    });
});
