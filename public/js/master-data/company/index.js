$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-company", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/master-data/company/data",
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
            { data: "DT_RowIndex", name: "DT_RowIndex", className: "text-center", orderable: false, searchable: false },
            {
                data: "actions",
                name: "actions",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
            { data: "name", name: "name", render: function (data) { return data ? data : "-"; } },
            { data: "code", name: "code", render: function (data) { return data ? data : "-"; } },
            { data: "address", name: "address", render: function (data) { return data ? data : "-"; } },
            { data: "phone", name: "phone", render: function (data) { return data ? data : "-"; } },
            { data: "email", name: "email", render: function (data) { return data ? data : "-"; } },
            { data: "tax_identification_number", name: "tax_identification_number", render: function (data) { return data ? data : "-"; } },
            {
                data: "logo",
                name: "logo",
                orderable: false,
                searchable: false,
                className: "text-center",
                render: function (data) {
                    if (typeof data === "string" && data.trim().startsWith("<img")) {
                        return data;
                    }
                    return `<img src="${data}" alt="Company Logo" class="img-thumbnail shadow" style="max-height: 50px;" onerror="this.onerror=null; this.src='https://placehold.co/600x400';">`;
                },
            },
            { data: "note", name: "note" },
            {
                data: "status",
                name: "status",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
        ],
    });

    $("#btn-add-company").on("click", function () {
        window.open("/master-data/company/create");
    });
});

$(document).on("click", ".btn-edit-company", function () {
    var encryptedId = $(this).data("id");
    window.open(`/master-data/company/${encodeURIComponent(encryptedId)}/edit`);
});

$(document).on("click", ".btn-toggle-company", function () {
    var encryptedId = $(this).data("id");
    var status = $(this).data("status");
    var message = status == 1 ? "deactivate" : "activate";

    Swal.fire({
        title: `Are you sure you want to ${message} this company?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes",
        cancelButtonText: "No",
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: `/master-data/company/${encodeURIComponent(encryptedId)}/toggle`,
                type: "POST",
                headers: {
                    "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
                },
                data: {
                    status: status,
                },
                success: function (response) {
                    if (response.status === 'success') {
                        Swal.fire(
                            "Updated!",
                            "Company status has been updated.",
                            "success"
                        );
                        $("#table-company").DataTable().ajax.reload();
                    }
                },
            });
        }
    });
});

$("#btn-search").on("click", function () {
    $("#table-company").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-company").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#table-company").DataTable().ajax.reload();
});
