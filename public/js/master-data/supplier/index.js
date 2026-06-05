$(function () {
    // Initialize DataTable with custom loader
    const { dataTable, loader } = initDataTableWithLoader("#table-supplier", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        ajax: {
            url: "/master-data/supplier/data",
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
      
            { data: "name", name: "name" },
            { data: "address", name: "address" },
            { data: "phone_number", name: "phone_number" },
            {
                data: "company",
                name: "company",
                orderable: false,
                searchable: false,
                className: "text-center",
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

    $("#btn-add-supplier").on("click", function () {
        window.open("/master-data/supplier/create");
    });
});

$(document).on("click", ".btn-edit-supplier", function () {
    let encryptedId = $(this).data("id");
    window.open(
        `/master-data/supplier/${encodeURIComponent(encryptedId)}/edit`
    );
});

$(document).on("click", ".btn-toggle-supplier", function () {
    var encryptedId = $(this).data("id");
    var status = $(this).data("status");
    var message = status == 1 ? "deactivate" : "activate";

    Swal.fire({
        title: `Are you sure you want to ${message} this supplier?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes",
        cancelButtonText: "No",
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: `/master-data/supplier/${encodeURIComponent(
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
                            "Supplier status has been updated.",
                            "success"
                        );
                        $("#table-supplier").DataTable().ajax.reload();
                    }
                },
            });
        }
    });
});

$("#btn-search").on("click", function () {
    $("#table-supplier").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-supplier").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#table-supplier").DataTable().ajax.reload();
});
