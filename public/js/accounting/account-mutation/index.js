$(function () {
    const params = new URLSearchParams(window.location.search);
    let companyId = $('meta[name="company-id"]').attr("content");


    const { dataTable, loader } = initDataTableWithLoader("#table-account-mutation", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/accounting/account-mutation/data",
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
            { data: "voucher_number", name: "voucher_number" },
            { data: "date", name: "date", className: "text-center" },
            {
                data: "total_debit",
                name: "total_debit",
                className: "text-right",
            },
            {
                data: "total_credit",
                name: "total_credit",
                className: "text-right",
            },
        ],
    });

    $("#btn-search").on("click", function () {
        $("#table-account-mutation").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        $("#table-account-mutation").DataTable().ajax.reload();
    });

    $("#btn-add-account-mutation").on("click", function () {
        window.open("/accounting/account-mutation/create");
    });

    $(document).on("click", ".btn-edit-account-mutation", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/accounting/account-mutation/${encodeURIComponent(
                encryptedId
            )}/edit`
        );
    });

    $(document).on("click", ".btn-delete-account-mutation", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this Account Mutation?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/accounting/account-mutation/delete/${encodeURIComponent(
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
                                "Account Mutation has been deleted.",
                                "success"
                            );
                            $("#table-account-mutation")
                                .DataTable()
                                .ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                        Swal.fire(
                            "Error!",
                            "Failed to delete mutation.",
                            "error"
                        );
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-post-account-mutation", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this Account Mutation?`,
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
                            url: `/accounting/account-mutation/${encodeURIComponent(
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
                                status: status == 1 ? 0 : 1,
                            },
                            success: function (response) {
                                if (response.status == "success") {
                                    Swal.fire(
                                        "Updated!",
                                        "Account Mutation status has been updated.",
                                        "success"
                                    );
                                    $("#table-account-mutation")
                                        .DataTable()
                                        .ajax.reload();
                                }
                            },
                            error: function (xhr, status, error) {
                                console.error(xhr.responseText);
                                Swal.fire(
                                    "Error!",
                                    "Failed to update mutation status.",
                                    "error"
                                );
                            },
                        });
                    }
                });
            }
        });
    });

    $("#table-account-mutation tbody").on(
        "click",
        "td.dt-control",
        function () {
            var table = $("#table-account-mutation").DataTable();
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
                    url: "/accounting/account-mutation/detail",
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

$(document).on("click", ".btn-voucher", function (e) {
    e.preventDefault();
    const id = $(this).data("id");
    const voucher = $(this).data("voucher");

    $("#voucher_number_input").val(voucher);
    $("#voucherForm").attr(
        "action",
        "/accounting/account-mutation/" + id + "/update-voucher"
    );
});
