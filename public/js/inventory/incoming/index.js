$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-incoming", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/inventory/incoming/data",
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
                data: "quantity_order",
                name: "quantity_order",
                className: "text-right",
            },
            {
                data: "quantity_warehouse",
                name: "quantity_warehouse",
                className: "text-right",
            },
            {
                data: "quantity_remaining",
                name: "quantity_remaining",
                className: "text-right",
            },
        ],
    });

    $("#btn-search").on("click", function () {
        $("#table-incoming").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        $("#table-incoming").DataTable().ajax.reload();
    });

    $("#table-incoming tbody").on("click", "td.dt-control", function () {
        var table = $("#table-incoming").DataTable();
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
                url: "/inventory/incoming/detail",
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

    $(document).on("click", ".btn-send-incoming", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to send this incoming?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/inventory/incoming/${encodeURIComponent(
                        encryptedId
                    )}/send`,
                    type: "PATCH",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    success: function (response) {
                        if (response.status == "success") {
                            Swal.fire(
                                "Updated!",
                                "Incoming has been sent.",
                                "success"
                            );
                            $("#table-incoming").DataTable().ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        Swal.fire({
                            icon: "warning",
                            title: "Oops...",
                            text: "Failed to send incoming.",
                        });
                        console.error(xhr.responseText);
                    },
                });
            }
        });
    });
});
