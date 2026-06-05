$(function () {
    $("#table-menu").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/control-panel/menu/data",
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
            {
                data: "icon",
                name: "icon",
                render: function (data, type, row) {
                    return `<h3><i class="fa fa-${data}"></i></h3>`;
                }
            },
            { data: "url", name: "url" },
            {
                data: "parent_id",
                name: "parent_id",
                render: function (data, type, row) {
                    return data == null ? "-" : data;
                }
            },
            {
                data: "separator_title_above",
                name: "separator_title_above",
                render: function (data, type, row) {
                    return data == null ? "-" : data;
                }
            },
            { data: "position_parent", name: "position_parent" },
            { data: "position_child", name: "position_child" },
            {
                data: "licence",
                name: "licence",
                orderable: false,
                searchable: false,
            },
            { data: "valid_until", name: "valid_until" },
            {
                data: "status",
                name: "status",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
        ],
    });

    $("#btn-add-menu").on("click", function () {
        window.open("/control-panel/menu/create");
    });

    $("#btn-search").on("click", function () {
        $("#table-menu").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        $("#table-menu").DataTable().ajax.reload();
    });

    $("#status").on("change", function () {
        $("#table-menu").DataTable().ajax.reload();
    });

    $(document).on("click", ".btn-edit-menu", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/control-panel/menu/${encodeURIComponent(encryptedId)}/edit`
        );
    });

    $(document).on("click", ".btn-toggle-menu", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");
        let message = status == 1 ? "deactivate" : "activate";

        Swal.fire({
            title: `Are you sure you want to ${message} this menu?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes',
            cancelButtonText: 'No'
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/control-panel/menu/${encodeURIComponent(encryptedId)}/toggle`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
                    },
                    data: {
                        status: status == 1 ? 0 : 1,
                    },
                    success: function (response) {
                        if (response.status == "success") {
                            Swal.fire(
                                'Updated!',
                                'Menu status has been updated.',
                                'success'
                            );
                            $("#table-menu").DataTable().ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                    }
                });
            }
        });
    });

    $(document).on("click", ".btn-set-licence", function () {
        let encryptedId = $(this).data("id");

        $.ajax({
            url: `/control-panel/menu/${encodeURIComponent(encryptedId)}/get`,
            type: "GET",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            success: function (response) {
                if (response.status == "success") {
                    $("#modal-licence").modal("show");
                    $("#form-licence").attr("action", `/control-panel/menu/${encodeURIComponent(encryptedId)}/licence`);
                    $("#licence").val(response.data.licence);
                    $("#valid_until").val(response.data.valid_until);
                    $("#id").val(encryptedId);
                }
            },
            error: function (xhr, status, error) {
                console.error(xhr.responseText);
            }
        });
    });

    $("#form-licence").on("submit", function (e) {
        e.preventDefault();

        $.ajax({
            url: $(this).attr("action"),
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: $(this).serialize(),
            success: function (response) {
                if (response.status == "success") {
                    Swal.fire(
                        'Updated!',
                        'Menu licence has been updated.',
                        'success'
                    );
                    $("#table-menu").DataTable().ajax.reload();
                    $("#modal-licence").modal("hide");
                }
            },
            error: function (xhr, status, error) {
                console.error(xhr.responseText);
            }
        });
    });
});
