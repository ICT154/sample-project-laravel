$(function () {
    // Initialize DataTable with custom loader
    const { dataTable, loader } = initDataTableWithLoader("#table-customer", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        ajax: {
            url: "/master-data/customer/data",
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
            { data: "company", name: "company" },
            {
                data: "status",
                name: "status",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
        ],
    });

    $("#btn-add-customer").on("click", function () {
        window.open("/master-data/customer/create");
    });

    $("#btn-search").on("click", function () {
        $("#table-customer").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        loader.showWithMessage('Resetting filters...');
        $("#table-customer").DataTable().ajax.reload();
    });

    $("#status").on("change", function () {
        loader.showWithMessage('Filtering data...');
        $("#table-customer").DataTable().ajax.reload();
    });

    $(document).on("click", ".btn-edit-customer", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/master-data/customer/${encodeURIComponent(encryptedId)}/edit`
        );
    });

    $(document).on("click", ".btn-toggle-customer", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");
        let message = status == 1 ? "deactivate" : "activate";

        Swal.fire({
            title: `Are you sure you want to ${message} this customer?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/master-data/customer/${encodeURIComponent(
                        encryptedId
                    )}/toggle`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    data: {
                        status: status == 1 ? 0 : 1,
                    },
                    success: function (response) {
                        if (response.status == "success") {
                            Swal.fire(
                                "Updated!",
                                "Customer status has been updated.",
                                "success"
                            );
                            $("#table-customer").DataTable().ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                    },
                });
            }
        });
    });
});
