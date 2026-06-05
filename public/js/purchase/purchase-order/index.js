$(function () {
    // Initialize DataTable with custom loader
    const { dataTable, loader } = initDataTableWithLoader("#table-purchase-order", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        ajax: {
            url: "/purchase/purchase-order/data",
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
            { data: "supplier_name", name: "supplier_name" },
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

    $("#btn-add-purchase-order").on("click", function () {
        window.open("/purchase/purchase-order/create");
    });

    $(document).on("click", ".btn-edit-purchase-order", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/purchase/purchase-order/${encodeURIComponent(encryptedId)}/edit`
        );
    });

    $(document).on("click", ".btn-delete-purchase-order", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this purchase order?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/purchase/purchase-order/${encodeURIComponent(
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
                                "Purchase order has been deleted.",
                                "success"
                            );
                            $("#table-purchase-order")
                                .DataTable()
                                .ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                        Swal.fire(
                            "Error!",
                            "Failed to delete purchase order.",
                            "error"
                        );
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-post-purchase-order", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this purchase order?`,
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
                            url: `/purchase/purchase-order/${encodeURIComponent(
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
                                        "Purchase order status has been updated.",
                                        "success"
                                    );
                                    $("#table-purchase-order")
                                        .DataTable()
                                        .ajax.reload();
                                }
                            },
                            error: function (xhr, status, error) {
                                console.error(xhr.responseText);
                                Swal.fire(
                                    "Error!",
                                    "Failed to update purchase order status.",
                                    "error"
                                );
                            },
                        });
                    }
                });
            }
        });
    });

    $(document).on("click", ".btn-create-purchase-invoice", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to create a purchase invoice?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/purchase/purchase-order/${encodeURIComponent(
                        encryptedId
                    )}/invoice`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    success: function (response) {
                        if (response.status == "success") {
                            Swal.fire(
                                "Created!",
                                "Purchase invoice has been created.",
                                "success"
                            );
                            $("#table-purchase-order")
                                .DataTable()
                                .ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                        Swal.fire(
                            "Error!",
                            "Failed to create purchase invoice.",
                            "error"
                        );
                    },
                });
            }
        });
    });

    $("#btn-export").on("click", function () {
        let filters = {
            search: $("#textfilter").val(),
            status: $("#filter").val(),
        };

        let queryString = $.param(filters);
        window.location.href = "/purchase/purchase-order/excel?" + queryString;
    });

    $("#table-purchase-order tbody").on("click", "td.dt-control", function () {
        var table = $("#table-purchase-order").DataTable();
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
                url: "/purchase/purchase-order/detail",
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
});

$("#btn-search").on("click", function () {
    $("#table-purchase-order").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    loader.showWithMessage('Filtering data...');
    $("#table-purchase-order").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    loader.showWithMessage('Resetting filters...');
    $("#table-purchase-order").DataTable().ajax.reload();
});
