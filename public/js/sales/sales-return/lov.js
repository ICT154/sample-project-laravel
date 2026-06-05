$(function () {
    const url = window.location.href;
    const segments = url.split("/");
    const customerId = segments[segments.length - 1];
    console.log(customerId);

    $("#table-sales-invoice").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: `/sales/sales-return/lov/${customerId}/data`,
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
            { data: "sales_invoice_number", name: "sales_invoice_number" },
            { data: "item_name", name: "item_name" },
            { data: "item_price", name: "item_price", className: "text-right" },
            { data: "quantity", name: "quantity", className: "text-right" },
            { data: "total", name: "total", className: "text-right" },
        ],
    });

    $("#btn-add-sales-return").on("click", function () {
        let selectedItems = [];

        Swal.fire({
            title: "Please wait...",
            text: "Adding selected items.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        $(".checkbox-sales-invoice:checked").each(function () {
            selectedItems.push($(this).val()); // Get the encrypted ID value
        });

        if (selectedItems.length === 0) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select at least one item.",
            });
            return;
        }

        // Example: Send selected items via AJAX
        $.ajax({
            url: "/sales/sales-return/lov/store",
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

                setTimeout(() => {
                    if (window.opener) {
                        window.opener.location.reload();
                    }
                    window.close();
                }, 1000);
            },
            error: function (error) {
                Swal.fire({
                    icon: "error",
                    title: "Oops...",
                    text: "There is an error adding items.",
                });
                console.log(error);
            },
        });
    });
});
