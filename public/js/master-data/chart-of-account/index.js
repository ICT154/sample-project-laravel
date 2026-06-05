$(function () {
    const params = new URLSearchParams(window.location.search);
    let companyId = $('meta[name="company-id"]').attr("content");


    $("#btn-import").on("click", function () {
        $("#input-coa-excel").click();
    });

    $("#input-coa-excel").on("change", function () {
        if (this.files && this.files[0]) {
            Swal.fire({
                title: "Importing...",
                text: "Please wait while we process your file.",
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                },
            });

            const formData = new FormData();
            formData.append("file", this.files[0]);

            $.ajax({
                url: "/master-data/chart-of-account/import",
                method: "POST",
                headers: {
                    "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                        "content"
                    ),
                },
                data: formData,
                processData: false,
                contentType: false,
                success: function (data) {
                    Swal.close();
                    const success = data.success;
                    if (!success) {
                        Swal.fire({
                            icon: "error",
                            title: "Import Failed",
                            text:
                                data.message ||
                                "There was an error processing your file.",
                        });
                        return;
                    }

                    const warning = data.warning;
                    const message = data.message;
                    if (success && warning) {
                        Swal.fire({
                            icon: "warning",
                            title: "Import Completed with Warnings",
                            html: message || "Some records were not imported due to warnings.",
                        });
                        return;
                    }

                    Swal.fire({
                        icon: "success",
                        title: "Import Successful",
                        text: "Data imported successfully.",
                    });
                },
                error: function (xhr, status, error) {
                    Swal.close();
                    Swal.fire({
                        icon: "error",
                        title: "Import Failed",
                        text: "There was an error processing your file. Please try again.",
                    });
                },
            });

            // Clear the input so the same file can be uploaded again if needed
            $(this).val("");
        }
    });

    const { dataTable, loader } = initDataTableWithLoader("#table-chart-of-account", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/master-data/chart-of-account/data",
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
            { data: "name", name: "name" },
            { data: "group_id", name: "group_id" },
            {
                data: "status",
                name: "status",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
        ],
    });

    $("#btn-add-chart-of-account").on("click", function () {
        window.open("/master-data/chart-of-account/create");
    });

    $("#btn-search").on("click", function () {
        $("#table-chart-of-account").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        $("#table-chart-of-account").DataTable().ajax.reload();
    });

    $("#status").on("change", function () {
        $("#table-chart-of-account").DataTable().ajax.reload();
    });

    $(document).on("click", ".btn-edit-chart-of-account", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/master-data/chart-of-account/${encodeURIComponent(
                encryptedId
            )}/edit`
        );
    });

    $(document).on("click", ".btn-toggle-chart-of-account", function () {
        let encryptedId = $(this).data("id");
        let isActive = $(this).data("status");
        let message = isActive == 1 ? "deactivate" : "activate";

        Swal.fire({
            title: `Are you sure you want to ${message} this chart of account?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/master-data/chart-of-account/${encodeURIComponent(
                        encryptedId
                    )}/toggle`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    data: {
                        is_active: isActive == 1 ? 0 : 1,
                    },
                    success: function (response) {
                        if (response.status == "success") {
                            Swal.fire(
                                "Updated!",
                                "Chart of account status has been updated.",
                                "success"
                            );
                            $("#table-chart-of-account")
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
});
