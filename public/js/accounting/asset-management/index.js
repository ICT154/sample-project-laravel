$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-asset-management", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/accounting/asset-management/data",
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
            { data: "name", name: "name" },
            {
                data: "date_of_purchase",
                name: "date_of_purchase",
                className: "text-center",
            },
            {
                data: "price",
                name: "price",
                className: "text-right",
            },
            {
                data: "depreciation_duration",
                name: "depreciation_duration",
                className: "text-right",
            },
            {
                data: "depreciation_value",
                name: "depreciation_value",
                className: "text-right",
            },
        ],
    });

    $("#btn-add-asset-management").on("click", function () {
        window.open("/accounting/asset-management/create");
    });

    $(document).on("click", ".btn-edit-asset-management", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/accounting/asset-management/${encodeURIComponent(
                encryptedId
            )}/edit`
        );
    });

    $(document).on("click", ".btn-delete-asset-management", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this manageable asset?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/accounting/asset-management/delete/${encodeURIComponent(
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
                                "Asset has been deleted.",
                                "success"
                            );
                            $("#table-asset-management")
                                .DataTable()
                                .ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-post-asset-management", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");
        let statusCheck = status;

        if (status == "unpost") status += " (liquidate)";

        Swal.fire({
            title: `Are you sure you want to ${status} this manageable asset?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                promptForPassword(statusCheck == "unpost").then(
                    (passwordResult) => {
                        console.log(passwordResult);
                        if (passwordResult.isConfirmed) {
                            $.ajax({
                                url: `/accounting/asset-management/${encodeURIComponent(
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
                                    status: statusCheck == "unpost" ? 0 : 1,
                                },
                                success: function (response) {
                                    if (response.status == "success") {
                                        Swal.fire(
                                            "Updated!",
                                            "Asset status has been updated.",
                                            "success"
                                        );
                                        $("#table-asset-management")
                                            .DataTable()
                                            .ajax.reload();
                                    }
                                },
                                error: function (xhr, status, error) {
                                    console.error(xhr.responseText);
                                },
                            });
                        }
                    }
                );
            }
        });
    });

    $("#table-asset-management tbody").on(
        "click",
        "td.dt-control",
        function () {
            var table = $("#table-asset-management").DataTable();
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
                    url: "/accounting/asset-management/detail",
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

$("#btn-search").on("click", function () {
    $("#table-asset-management").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-asset-management").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#table-asset-management").DataTable().ajax.reload();
});
