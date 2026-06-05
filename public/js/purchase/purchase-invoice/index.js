$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-purchase-invoice", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/purchase/purchase-invoice/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.filter = $("#filter").val();
                data.textfiltersupplier = $("#textfiltersupplier").val();
                data.filterpaid = $("#filterpaid").val();
                data.textfilter = $("#textfilter").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
            },
            dataSrc: function (json) {
                $("#total-quantity-footer").text(json.summary.totalQuantity);
                $("#total-footer").text(json.summary.total);
                $("#total-discount-footer").text(json.summary.totalDiscount);
                $("#total-tax-footer").text(json.summary.totalTax);
                $("#total-grandtotal-footer").text(
                    json.summary.totalGrandTotal
                );
                $("#total-totalpaid-footer").text(json.summary.totalPayment);
                $("#total-totalremaining-footer").text(
                    json.summary.totalRemaining
                );

                return json.data;
            },
        },
        columns: [
            {
                className: "dt-control text-center",
                orderable: false,
                data: null,
                defaultContent:
                    '<i class="fa fa-plus-square fa-lg text-primary toggle-icon"></i>',
            },
            {
                data: "DT_RowIndex",
                name: "DT_RowIndex",
                className: "text-center",
                orderable: false,
                searchable: false,
            },
            {
                data: "actions",
                name: "actions",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
            { data: "number", name: "number" },
            { data: "purchase_order_number", name: "purchase_order_number" },
            { data: "supplier_name", name: "supplier_name" },
            { data: "company_name", name: "company_name" },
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
            {
                data: "total_paid",
                name: "total_paid",
                className: "text-right",
            },
            {
                data: "total_remaining",
                name: "total_remaining",
                className: "text-right",
            },
        ],
    });

    $(document).on("click", ".btn-edit-purchase-invoice", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/purchase/purchase-invoice/${encodeURIComponent(encryptedId)}/edit`
        );
    });

    $(document).on("click", ".btn-delete-purchase-invoice", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this purchase invoice?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/purchase/purchase-invoice/${encodeURIComponent(
                        encryptedId
                    )}`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    success: function (response) {
                        if (response.success) {
                            Swal.fire(
                                "Deleted!",
                                "Purchase invoice has been deleted.",
                                "success"
                            );
                            $("#table-purchase-invoice")
                                .DataTable()
                                .ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                        Swal.fire(
                            "Error!",
                            "Failed to delete purchase invoice.",
                            "error"
                        );
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-post-purchase-invoice", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this purchase invoice?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                promptForPassword(status == "unpost").then((passwordResult) => {
                    if (passwordResult.isConfirmed) {
                        $.ajax({
                            url: `/purchase/purchase-invoice/${encodeURIComponent(
                                encryptedId
                            )}/post`,
                            type: "POST",
                            headers: {
                                "X-CSRF-TOKEN": $(
                                    'meta[name="csrf-token"]'
                                ).attr("content"),
                            },
                            data: {
                                password: passwordResult.value,
                                status: status == "unpost" ? 0 : 1,
                            },
                            success: function (response) {
                                if (response.status == "success") {
                                    Swal.fire(
                                        "Updated!",
                                        "Purchase invoice status has been updated.",
                                        "success"
                                    );
                                    $("#table-purchase-invoice")
                                        .DataTable()
                                        .ajax.reload();
                                }
                            },
                            error: function (xhr, status, error) {
                                console.error(xhr.responseText);
                                Swal.fire(
                                    "Error!",
                                    "Failed to update purchase invoice status.",
                                    "error"
                                );
                            },
                        });
                    }
                });
            }
        });
    });

    $("#table-purchase-invoice tbody").on(
        "click",
        "td.dt-control",
        function () {
            var table = $("#table-purchase-invoice").DataTable();
            var tr = $(this).closest("tr");
            var row = table.row(tr);
            var icon = $(this).find(".toggle-icon");

            if (row.child.isShown()) {
                // Row is already open - close it
                row.child.hide();
                tr.removeClass("shown");
                icon.removeClass("fa-minus-square").addClass("fa-plus-square");
            } else {
                // Open this row
                row.child("Loading details...").show();
                tr.addClass("shown");
                icon.removeClass("fa-plus-square").addClass("fa-minus-square");

                // Fetch additional details from the server via AJAX
                var rowData = row.data();
                $.ajax({
                    url: "/purchase/purchase-invoice/detail",
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    data: { id: rowData.id },
                    success: function (response) {
                        row.child(response.html).show();
                    },
                    error: function () {
                        row.child("Failed to load details.").show();
                    },
                });
            }
        }
    );
});

$("#btn-export").on("click", function () {
    let filters = {
        search: $("#textfilter").val(),
        status: $("#filter").val(),
        paid: $("#filterpaid").val(),
        date_from: $("#date_from").val(),
        date_to: $("#date_to").val(),
        supplier: $("#textfiltersupplier").val(),
    };

    let queryString = $.param(filters);
    window.location.href = "/purchase/purchase-invoice/excel?" + queryString;
});

$("#btn-print").on("click", function () {
    let filters = {
        textfilter: $("#textfilter").val(),
        filter: $("#filter").val(),
        filterpaid: $("#filterpaid").val(),
        date_from: $("#date_from").val(),
        date_to: $("#date_to").val(),
        textfiltersupplier: $("#textfiltersupplier").val(),
    };

    let queryString = $.param(filters);
    window.open("/taxes/purchase-invoice/print?" + queryString, "_blank");
});

$("#btn-search").on("click", function () {
    $("#table-purchase-invoice").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-purchase-invoice").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#textfiltersupplier").val("");
    $("#suppliername").val("");
    $("#date_from").val("");
    $("#date_to").val("");
    $("#table-purchase-invoice").DataTable().ajax.reload();
});

$(function () {
    $("#suppliername").initializeAutocomplete(
        "/master-data/supplier/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#textfiltersupplier").val(item.value);
            $("#textfiltersupplier").trigger("change");
        }
    );

    $("#suppliername").on("input", function () {
        if ($(this).val().trim() === "") {
            $("#textfiltersupplier").val("");
        }
    });
});
