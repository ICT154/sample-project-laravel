$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-billing", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/sales/billing/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.filter = $("#filter").val();
                data.textfiltercustomer = $("#textfiltercustomer").val();
                data.textfilter = $("#textfilter").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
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
            { data: "date", name: "date", className: "text-center" },
            { data: "number", name: "number" },
            { data: "customer_name", name: "customer_name" },
            { data: "total", name: "total", className: "text-right" },
        ],
    });

    function loadFiltersFromStorage() {
        const filters = JSON.parse(localStorage.getItem("billingFilters")) || {};
        if (filters.filter) $("#filter").val(filters.filter);
        if (filters.textfilter) $("#textfilter").val(filters.textfilter);
        if (filters.textfiltercustomer) $("#textfiltercustomer").val(filters.textfiltercustomer);
        if (filters.customername) $("#customername").val(filters.customername);
        if (filters.date_from) $("#date_from").val(filters.date_from);
        if (filters.date_to) $("#date_to").val(filters.date_to);
    }

    function saveFiltersToStorage() {
        const filters = {
            filter: $("#filter").val(),
            textfilter: $("#textfilter").val(),
            textfiltercustomer: $("#textfiltercustomer").val(),
            customername: $("#customername").val(),
            date_from: $("#date_from").val(),
            date_to: $("#date_to").val(),
        };
        localStorage.setItem("billingFilters", JSON.stringify(filters));
    }

    loadFiltersFromStorage();

    $("#filter, #textfilter, #textfiltercustomer, #customername, #date_from, #date_to").on("change input", function () {
        saveFiltersToStorage();
    });

    $("#btn-add-billing").on("click", function () {
        let companyId = $('meta[name="company-id"]').attr("content");

        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first.",
            });
            return;
        }

        window.location.href = "/sales/billing/create";
    });

    $(document).on("click", ".btn-edit-billing", function () {
        let encryptedId = $(this).data("id");
        window.location.href = `/sales/billing/${encodeURIComponent(
            encryptedId
        )}/edit`;
    });

    $("#btn-export").on("click", function () {
        let filters = {
            search: $("#textfilter").val(),
            status: $("#filter").val(),
            customer: $("#textfiltercustomer").val(),
        };

        let queryString = $.param(filters);
        window.location.href = "/sales/billing/excel?" + queryString;
    });

    $(document).on("click", ".btn-delete-billing", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this billing?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/sales/billing/${encodeURIComponent(
                        encryptedId
                    )}/destroy`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    success: function (response) {
                        if (response.success == true) {
                            Swal.fire(
                                "Deleted!",
                                "Billing has been deleted.",
                                "success"
                            );
                            $("#table-billing")
                                .DataTable()
                                .ajax.reload(null, false);
                        }
                    },
                    error: function (xhr) {
                        console.error(xhr.responseText);
                        Swal.fire(
                            "Error!",
                            "Failed to delete billing.",
                            "error"
                        );
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-post-billing", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this billing?`,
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
                            url: `/sales/billing/${encodeURIComponent(
                                encryptedId
                            )}/post`,
                            type: "POST",
                            headers: {
                                "X-CSRF-TOKEN": $(
                                    'meta[name="csrf-token"]'
                                ).attr("content"),
                            },
                            data: {
                                password: passwordResult.value,
                                status: status == "unpost" ? 0 : 1,
                            },
                            success: function (response) {
                                if (response.status == "success") {
                                    Swal.fire(
                                        "Updated!",
                                        "Billing status has been updated.",
                                        "success"
                                    );
                                    $("#table-billing")
                                        .DataTable()
                                        .ajax.reload(null, false);
                                }
                            },
                            error: function (xhr) {
                                console.error(xhr.responseText);
                                Swal.fire(
                                    "Error!",
                                    "Failed to update billing status.",
                                    "error"
                                );
                            },
                        });
                    }
                });
            }
        });
    });

    $("#table-billing tbody").on("click", "td.dt-control", function () {
        var table = $("#table-billing").DataTable();
        var tr = $(this).closest("tr");
        var row = table.row(tr);
        var icon = $(this).find(".toggle-icon");

        if (row.child.isShown()) {
            row.child.hide();
            tr.removeClass("shown");
            icon.removeClass("fa-minus-square").addClass("fa-plus-square");
        } else {
            row.child("Loading details...").show();
            tr.addClass("shown");
            icon.removeClass("fa-plus-square").addClass("fa-minus-square");

            var rowData = row.data();
            $.ajax({
                url: "/sales/billing/detail",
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

    $("#btn-search").on("click", function () {
        saveFiltersToStorage();
        $("#table-billing").DataTable().ajax.reload();
    });

    $("#status").on("change", function () {
        saveFiltersToStorage();
        $("#table-billing").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        $("#textfiltercustomer").val("");
        $("#customername").val("");
        $("#date_from").val("");
        $("#date_to").val("");
        localStorage.removeItem("billingFilters");
        $("#table-billing").DataTable().ajax.reload();
    });

    $("#customername").initializeAutocomplete(
        "/master-data/customer/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#textfiltercustomer").val(item.value);
            saveFiltersToStorage();
            $("#textfiltercustomer").trigger("change");
        }
    );

    $("#customername").on("input", function () {
        if ($(this).val().trim() === "") {
            $("#textfiltercustomer").val("");
        }
        saveFiltersToStorage();
    });
});
