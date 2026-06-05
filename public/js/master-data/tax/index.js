$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-tax", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/master-data/tax/data",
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
            { data: "id", name: "id", className: "text-center" },
            {
                data: "actions",
                name: "actions",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
            { data: "name", name: "name" },
            {
                data: "rate",
                name: "rate",
                searchable: false,
                className: "text-right",
            },
            {
                data: "status",
                name: "status",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
        ],
    });

    $("#btn-add-tax").on("click", function () {
        window.open("/master-data/tax/create");
    });
});

$(document).on("click", ".btn-edit-tax", function () {
    var encryptedId = $(this).data("id");
    window.open(`/master-data/tax/${encodeURIComponent(encryptedId)}/edit`);
});

$(document).on("click", ".btn-toggle-tax", function () {
    var encryptedId = $(this).data("id");
    var status = $(this).data("status");
    var message = status == 1 ? "deactivate" : "activate";

    Swal.fire({
        title: `Are you sure you want to ${message} this tax?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes",
        cancelButtonText: "No",
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: `/master-data/tax/${encodeURIComponent(
                    encryptedId
                )}/toggle`,
                type: "PATCH",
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
                            "Tax status has been updated.",
                            "success"
                        );
                        $("#table-tax").DataTable().ajax.reload();
                    }
                },
            });
        }
    });
});

$("#btn-search").on("click", function () {
    $("#table-tax").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-tax").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#table-tax").DataTable().ajax.reload();
});

