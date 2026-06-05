$(function () {
    $("#table-user").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/control-panel/user/data",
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
            { data: "name", name: "name" },
            { data: "username", name: "username" },
            { data: "email", name: "email" },
        ],
    });

    $("#btn-add-user").on("click", function () {
        window.open("/control-panel/user/create");
    });

    $("#btn-search").on("click", function () {
        $("#table-user").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        $("#table-user").DataTable().ajax.reload();
    });

    $("#status").on("change", function () {
        $("#table-user").DataTable().ajax.reload();
    });

    $(document).on("click", ".btn-edit-user", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/control-panel/user/${encodeURIComponent(encryptedId)}/edit`
        );
    });

    $(document).on("click", ".btn-toggle-user", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");
        let message = status == 1 ? "deactivate" : "activate";

        Swal.fire({
            title: `Are you sure you want to ${message} this user?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/control-panel/user/${encodeURIComponent(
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
                                "User status has been updated.",
                                "success"
                            );
                            $("#table-user").DataTable().ajax.reload();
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
