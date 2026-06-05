$(function () {
    const params = new URLSearchParams(window.location.search);
    let companyId = $('meta[name="company-id"]').attr("content");


    const { dataTable, loader } = initDataTableWithLoader("#table-purchase-payment", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/purchase/purchase-payment/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.filter = $("#filter").val();
                data.textfilter = $("#textfilter").val();
                data.textfiltersupplier = $("#textfiltersupplier").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
                data.filterpaid = $("#filterpaid").val();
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
            { data: "date", name: "date", className: "text-center" },
            { data: "number", name: "number" },
            { data: "supplier_name", name: "supplier_name" },
            { data: "total", name: "total", className: "text-right" },
            { data: "total_paid", name: "total_paid", className: "text-right" },
            {
                data: "total_remaining",
                name: "total_remaining",
                className: "text-right",
            },
            { data: "voucher_number", name: "voucher_number" },
        ],
    });

    $("#btn-add-purchase-payment").on("click", function () {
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

        window.location.href = "/purchase/purchase-payment/create";
    });

    $(document).on("click", ".btn-edit-purchase-payment", function () {
        let encryptedId = $(this).data("id");
        window.location.href = `/purchase/purchase-payment/${encodeURIComponent(
            encryptedId
        )}/edit`;
    });

    $(document).on("click", ".btn-delete-purchase-payment", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this purchase payment?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/purchase/purchase-payment/delete/${encodeURIComponent(
                        encryptedId
                    )}`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    success: function (response) {
                        if (response.success == true) {
                            Swal.fire(
                                "Deleted!",
                                "Purchase payment has been deleted.",
                                "success"
                            );
                            $("#table-purchase-payment")
                                .DataTable()
                                .ajax.reload(null, false);
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                        Swal.fire(
                            "Error!",
                            "Failed to delete purchase payment.",
                            "error"
                        );
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-post-purchase-payment", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this purchase payment?`,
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
                            url: `/purchase/purchase-payment/${encodeURIComponent(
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
                                        "Purchase payment status has been updated.",
                                        "success"
                                    );
                                    $("#table-purchase-payment")
                                        .DataTable()
                                        .ajax.reload(null, false);
                                }
                            },
                            error: function (xhr, status, error) {
                                console.error(xhr.responseText);
                                Swal.fire(
                                    "Error!",
                                    "Failed to update purchase payment status.",
                                    "error"
                                );
                            },
                        });
                    }
                });
            }
        });
    });

    $("#table-purchase-payment tbody").on(
        "click",
        "td.dt-control",
        function () {
            var table = $("#table-purchase-payment").DataTable();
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
                    url: "/purchase/purchase-payment/detail",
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

    $("#btn-export").on("click", function () {
        let filters = {
            search: $("#textfilter").val(),
            status: $("#filter").val(),
            date_from: $("#date_from").val(),
            date_to: $("#date_to").val(),
            textfiltersupplier: $("#textfiltersupplier").val(),
            filterpaid: $("#filterpaid").val(),
        };

        let queryString = $.param(filters);
        window.location.href =
            "/purchase/purchase-payment/excel?" + queryString;
    });
});

$("#btn-search").on("click", function () {
    $("#table-purchase-payment").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-purchase-payment").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#textfiltersupplier").val("");
    $("#suppliername").val("");
    $("#date_from").val("");
    $("#date_to").val("");
    $("#table-purchase-payment").DataTable().ajax.reload();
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
