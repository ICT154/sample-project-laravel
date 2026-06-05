$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-sales-return", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/sales/sales-return/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.filter = $("#filter").val();
                data.textfilter = $("#textfilter").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
                data.is_used = $("#is_used").val();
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
            // { data: "sales_order_number", name: "sales_order_number" },
            { data: "sales_invoice_number", name: "sales_invoice_number" },
            { data: "customer_name", name: "customer_name" },
            { data: "note", name: "note" },
            { data: "date", name: "date", className: "text-center" },
            {
                data: "total_quantity",
                name: "total_quantity",
                className: "text-right",
            },
            // { data: "subtotal", name: "subtotal", className: "text-right" },
            // { data: "discount", name: "discount", className: "text-right" },
            // { data: "tax", name: "tax", className: "text-right" },
            { data: "total", name: "total", className: "text-right" },
            { data: "total_used", name: "total_used", className: "text-right" },
            { data: "total_remaining", name: "total_remaining", className: "text-right" },
            // {
            //     data: "total_used",
            //     name: "total_used",
            //     className: "text-center",
            //     render: function (data) {
            //         return data ? "Used" : "Not Used";
            //     },
            // },
            // {
            //     data: "total_remaining",
            //     name: "total_remaining",
            //     className: "text-center",
            //     render: function (data) {
            //         return data ? data : "-";
            //     },
            // },
        ],
    });

    $("#btn-add-sales-return").on("click", function () {
        // Get company id.
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");


        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first.",
            });
            return;
        }

        window.open("/sales/sales-return/create");
    });

    $(document).on("click", ".btn-edit-sales-return", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/sales/sales-return/${encodeURIComponent(encryptedId)}/edit`
        );
    });

    $(document).on("click", ".btn-delete-sales-return", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this sales return?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/sales/sales-return/${encodeURIComponent(
                        encryptedId
                    )}`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    success: function (response) {
                        window.location.reload();

                        if (response.status == "success") {
                            Swal.fire(
                                "Deleted!",
                                "Sales return has been deleted.",
                                "success"
                            );
                            $("#table-sales-return").DataTable().ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                        Swal.fire(
                            "Error!",
                            "Failed to delete sales return.",
                            "error"
                        );
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-post-sales-return", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this sales return?`,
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
                            url: `/sales/sales-return/${encodeURIComponent(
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
                                window.location.reload();

                                if (response.status == "success") {
                                    Swal.fire(
                                        "Updated!",
                                        "Sales return status has been updated.",
                                        "success"
                                    );
                                    $("#table-sales-return")
                                        .DataTable()
                                        .ajax.reload();
                                }
                            },
                            error: function (xhr, status, error) {
                                console.error(xhr.responseText);
                                Swal.fire(
                                    "Error!",
                                    "Failed to update sales return status.",
                                    "error"
                                );
                            },
                        });
                    }
                });
            }
        });
    });

    $("#table-sales-return tbody").on("click", "td.dt-control", function () {
        var table = $("#table-sales-return").DataTable();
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
                url: "/sales/sales-return/detail",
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
    });

    $("#btn-export").on("click", function () {
        let filters = {
            search: $("#textfilter").val(),
            status: $("#filter").val(),
            date_from: $("#date_from").val(),
            date_to: $("#date_to").val(),
            is_used: $("#is_used").val(),
        };

        let queryString = $.param(filters);
        window.location.href = "/sales/sales-return/excel?" + queryString;
    });
});

$("#btn-search").on("click", function () {
    $("#table-sales-return").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-sales-return").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#date_from").val("");
    $("#date_to").val("");
    $("#table-sales-return").DataTable().ajax.reload();
});
