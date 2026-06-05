$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-purchase-return", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/purchase/purchase-return/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.filter = $("#filter").val();
                data.textfilter = $("#textfilter").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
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

    $("#btn-add-purchase-return").on("click", function () {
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

        window.open("/purchase/purchase-return/create");
    });

    $(document).on("click", ".btn-edit-purchase-return", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/purchase/purchase-return/${encodeURIComponent(encryptedId)}/edit`
        );
    });

    $(document).on("click", ".btn-delete-purchase-return", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this purchase return?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/purchase/purchase-return/${encodeURIComponent(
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
                                "Purchase return has been deleted.",
                                "success"
                            );
                            $("#table-purchase-return")
                                .DataTable()
                                .ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                        Swal.fire(
                            "Error!",
                            "Failed to delete purchase return.",
                            "error"
                        );
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-post-purchase-return", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this purchase return?`,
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
                            url: `/purchase/purchase-return/${encodeURIComponent(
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
                                        "Purchase return status has been updated.",
                                        "success"
                                    );
                                    $("#table-purchase-return")
                                        .DataTable()
                                        .ajax.reload();
                                }
                            },
                            error: function (xhr, status, error) {
                                console.error(xhr.responseText);
                                Swal.fire(
                                    "Error!",
                                    "Failed to update purchase return status.",
                                    "error"
                                );
                            },
                        });
                    }
                });
            }
        });
    });

    $("#table-purchase-return tbody").on("click", "td.dt-control", function () {
        var table = $("#table-purchase-return").DataTable();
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
                url: "/purchase/purchase-return/detail",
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
        };

        let queryString = $.param(filters);
        window.location.href = "/purchase/purchase-return/excel?" + queryString;
    });
});

$("#btn-search").on("click", function () {
    $("#table-purchase-return").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-purchase-return").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#date_from").val("");
    $("#date_to").val("");
    $("#table-purchase-return").DataTable().ajax.reload();
});
