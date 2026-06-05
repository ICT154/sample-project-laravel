$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-mutation-in", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/inventory/mutation-in/data",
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
            { data: "date", name: "date", className: "text-center" },
            {
                data: "quantity",
                name: "quantity",
                className: "text-right",
            },
        ],
    });

    $("#btn-add-mutation-in").on("click", function () {
        window.open("/inventory/mutation-in/create");
    });

    $(document).on("click", ".btn-edit-mutation-in", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/inventory/mutation-in/${encodeURIComponent(encryptedId)}/edit`
        );
    });

    $(document).on("click", ".btn-delete-mutation-in", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this mutation?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/inventory/mutation-in/${encodeURIComponent(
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
                                "Sales order has been deleted.",
                                "success"
                            );
                            $("#table-mutation-in").DataTable().ajax.reload();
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

    $(document).on("click", ".btn-post-mutation-in", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this mutation?`,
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
                            url: `/inventory/mutation-in/${encodeURIComponent(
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
                                        "Sales order status has been updated.",
                                        "success"
                                    );
                                    $("#table-mutation-in")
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

    $("#table-mutation-in tbody").on("click", "td.dt-control", function () {
        var table = $("#table-mutation-in").DataTable();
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
                url: "/inventory/mutation-in/detail",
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
    $("#table-mutation-in").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-mutation-in").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#table-mutation-in").DataTable().ajax.reload();
});
