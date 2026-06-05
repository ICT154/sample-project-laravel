$(function () {
    $("#table-sales-invoice").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/sales/coretax-export/data",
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
            { data: "number", name: "number" },
            { data: "sales_order_number", name: "sales_order_number" },
            { data: "customer_name", name: "customer_name" },
            { data: "date", name: "date", className: "text-center" },
            {
                data: "total_quantity",
                name: "total_quantity",
                className: "text-right",
            },
            { data: "subtotal", name: "subtotal", className: "text-right" },
            { data: "discount", name: "discount", className: "text-right" },
            { data: "tax", name: "tax", className: "text-right" },
            { data: "total", name: "total", className: "text-right" },
        ],
    });

    $("#btn-export-coretax").on("click", function () {
        let selectedItems = [];

        $(".checkbox-sales-invoice:checked").each(function () {
            selectedItems.push($(this).val());
        });

        if (selectedItems.length === 0) {
            alert("Please select at least one item.");
            return;
        }

        Swal.fire({
            title: "Are you sure you want to export the selected sales invoices?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                let form = $("<form>")
                    .attr("method", "POST")
                    .attr("action", "/sales/coretax-export/export");

                form.append(
                    $("<input>")
                        .attr("type", "hidden")
                        .attr("name", "_token")
                        .val($('meta[name="csrf-token"]').attr("content"))
                );

                selectedItems.forEach((item) => {
                    form.append(
                        $("<input>")
                            .attr("type", "hidden")
                            .attr("name", "selectedItems[]")
                            .val(item)
                    );
                });

                $("body").append(form);
                form.submit();
                form.remove();
            }
        });
    });
});

$("#btn-search").on("click", function () {
    $("#table-sales-invoice").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-sales-invoice").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#table-sales-invoice").DataTable().ajax.reload();
});
