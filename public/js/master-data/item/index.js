$(function () {
    // Initialize DataTable with custom loader
    const { dataTable, loader } = initDataTableWithLoader("#table-item", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        ajax: {
            url: "/master-data/item/data",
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
            { data: "stock_keeping_unit", name: "stock_keeping_unit" },
            { data: "name", name: "name" },
            { data: "price", name: "price", className: "text-right" },
            {
                data: "status",
                name: "status",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
        ],
    });

    $("#btn-add-item").on("click", function () {
        window.open("/master-data/item/create");
    });
});

$(document).on("click", ".btn-edit-item", function () {
    let encryptedId = $(this).data("id");
    window.open(`/master-data/item/${encodeURIComponent(encryptedId)}/edit`);
});

$(document).on("click", ".btn-toggle-item", function () {
    var encryptedId = $(this).data("id");
    var status = $(this).data("status");
    var message = status == 1 ? "deactivate" : "activate";

    Swal.fire({
        title: `Are you sure you want to ${message} this item?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes",
        cancelButtonText: "No",
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: `/master-data/item/${encodeURIComponent(
                    encryptedId
                )}/toggle`,
                type: "POST",
                headers: {
                    "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                        "content"
                    ),
                },
                data: {
                    status: status,
                },
                success: function (response) {
                    if (response.status) {
                        Swal.fire(
                            "Updated!",
                            "Item status has been updated.",
                            "success"
                        );
                        $("#table-item").DataTable().ajax.reload();
                    }
                },
            });
        }
    });
});

$("#btn-search").on("click", function () {
    $("#table-item").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-item").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#table-item").DataTable().ajax.reload();
});
