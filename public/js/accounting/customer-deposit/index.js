$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-customer-deposit", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/accounting/customer-deposit/data",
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
            { data: "number", name: "number" },
            { data: "customer_name", name: "customer_name" },
            { data: "date", name: "date" },
            {
                data: "total",
                name: "total",
                className: "text-right",
            },
            {
                data: "cash",
                name: "cash",
                className: "text-right",
            },
            {
                data: "transfer",
                name: "transfer",
                className: "text-right",
            },
            { data: "note", name: "note" },
            {
                data: "is_used",
                name: "is_used",
                className: "text-center",
                render: function (data) {
                    return data ? "Dipakai" : "Belum";
                },
            },
            {
                data: "voucher_number",
                name: "voucher_number",
                className: "text-center",
                render: function (data) {
                    return data ? data : "-";
                },
            },
        ],
    });

    $("#btn-add-customer-deposit").on("click", function () {
        const companyId = new URLSearchParams(window.location.search).get(
            "company_id"
        );
        $("#company-id").val(companyId);

        if (companyId === "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first.",
            });
            return;
        }

        window.location.href = "/accounting/customer-deposit/create";
    });
});

$(document).on("click", ".btn-edit-customer-deposit", function () {
    let encryptedId = $(this).data("id");
    window.location.href = `/accounting/customer-deposit/${encodeURIComponent(
        encryptedId
    )}/edit`;
});

$(document).on("click", ".btn-post-customer-deposit", function () {
    let encryptedId = $(this).data("id");
    let status = $(this).data("status");

    Swal.fire({
        title: `Are you sure you want to ${status} this deposit?`,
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
                        url: `/accounting/customer-deposit/${encodeURIComponent(
                            encryptedId
                        )}/post`,
                        type: "POST",
                        headers: {
                            "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                                "content"
                            ),
                        },
                        data: {
                            password: passwordResult.value,
                            status: status == 1 ? 0 : 1,
                        },
                        success: function (response) {
                            if (response.status == "success") {
                                Swal.fire(
                                    "Updated!",
                                    "Customer deposit status has been updated.",
                                    "success"
                                );
                                $("#table-customer-deposit")
                                    .DataTable()
                                    .ajax.reload();
                            }
                        },
                        error: function (xhr, status, error) {
                            console.error(xhr.responseText);
                            Swal.fire(
                                "Error!",
                                "Failed to update deposit status.",
                                "error"
                            );
                        },
                    });
                }
            });
        }
    });
});

$(document).on("click", ".btn-delete-customer-deposit", function () {
    let encryptedId = $(this).data("id");

    Swal.fire({
        title: `Are you sure you want to delete this deposit?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes",
        cancelButtonText: "No",
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: `/accounting/customer-deposit/delete/${encodeURIComponent(
                    encryptedId
                )}`,
                type: "POST",
                headers: {
                    "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                        "content"
                    ),
                },
                success: function (response) {
                    if (response.status == "success") {
                        Swal.fire(
                            "Deleted!",
                            "Customer deposit has been deleted.",
                            "success"
                        );
                        $("#table-customer-deposit").DataTable().ajax.reload();
                    }
                },
                error: function (xhr, status, error) {
                    console.error(xhr.responseText);
                    Swal.fire("Error!", "Failed to delete deposit.", "error");
                },
            });
        }
    });
});

$("#btn-search").on("click", function () {
    $("#table-customer-deposit").DataTable().ajax.reload();
});

$("#status").on("change", function () {
    $("#table-customer-deposit").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#table-customer-deposit").DataTable().ajax.reload();
});
