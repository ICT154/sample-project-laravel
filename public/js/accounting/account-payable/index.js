$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-account-payable", {
        dom: "Blrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/accounting/account-payable/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.filter = $("#filter").val();
                data.textfilter = $("#textfilter").val();
                data.textfiltersupplier = $("#textfiltersupplier").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
            },
            dataSrc: function (json) {
                $("#total-footer").text(json.summary.total);
                $("#payment-footer").text(json.summary.payment);
                $("#remaining-footer").text(json.summary.remaining);

                return json.data;
            },
        },
        columns: [
            {
                className: "dt-control",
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
            {
                data: "numbering.number",
                name: "numbering.number",
                render: function (data) {
                    return data ? data : "-";
                },
            },
            { data: "voucher_number", name: "voucher_number" },
            { data: "supplier", name: "supplier" },
            { data: "company", name: "company" },
            { data: "account", name: "account" },
            { data: "date", name: "date", className: "text-center" },
            { data: "total", name: "total", className: "text-right" },
            {
                data: "total_payment",
                name: "total_payment",
                className: "text-right",
            },
            {
                data: "total_remaining",
                name: "total_remaining",
                className: "text-right",
            },
            { data: "type", name: "type" },
            { data: "created_by", name: "created_by" },
            { data: "updated_by", name: "updated_by" },
        ],
        buttons: [
            {
                extend: "excelHtml5",
                text: "Export Excel",
                className: "btn btn-success mb-3",
                exportOptions: {
                    columns: ":visible:not(.dt-control):not(:eq(2))",
                },
            },
        ],
    });

    $("#btn-add-account-payable").on("click", function () {
        // Get company id.
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");


        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first.",
            });
            return;
        }

        window.location.href = "/accounting/account-payable/create";
    });

    $("#btn-add-account-payable-bank").on("click", function () {
        // Get company id.
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");

        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first.",
            });
            return;
        }

        window.location.href = "/accounting/account-payable/create/bank";
    });

    $("#btn-add-account-payable-mix").on("click", function () {
        // Get company id.
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");


        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first.",
            });
            return;
        }

        window.location.href = "/accounting/account-payable/create/mix";
    });

    $(document).on("click", ".btn-edit-account-payable", function () {
        let encryptedId = $(this).data("id");
        window.location.href = `/accounting/account-payable/${encodeURIComponent(
            encryptedId
        )}/edit`;
    });

    $(document).on("click", ".btn-delete-account-payable", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this account payable?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/accounting/account-payable/delete/${encodeURIComponent(
                        encryptedId
                    )}`,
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
                                "Account payable has been deleted.",
                                "success"
                            );
                            $("#table-account-payable")
                                .DataTable()
                                .ajax.reload(null, false);
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-post-account-payable", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this account payable?`,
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
                        Swal.fire({
                            title: "Processing...",
                            html: "Please wait while we update the status.",
                            allowOutsideClick: false,
                            didOpen: () => {
                                Swal.showLoading();
                            },
                        });

                        $.ajax({
                            url: `/accounting/account-payable/${encodeURIComponent(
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
                                Swal.close();
                                if (response.status) {
                                    Swal.fire(
                                        "Updated!",
                                        "Account payable status has been updated.",
                                        "success"
                                    );
                                } else {
                                    Swal.fire(
                                        "Error",
                                        response.message ||
                                        "Failed to process payable: The invoice has already been fully paid.",
                                        "error"
                                    );
                                }
                                $("#table-account-payable")
                                    .DataTable()
                                    .ajax.reload(null, false);
                            },
                            error: function (xhr) {
                                Swal.close();
                                let errorMessage =
                                    "Failed to process payable: The invoice has already been fully paid.";
                                try {
                                    const obj = JSON.parse(xhr.responseText);
                                    if (obj.message) {
                                        errorMessage = obj.message;
                                    } else if (obj.error) {
                                        errorMessage = obj.error;
                                    }
                                } catch (e) {
                                    if (
                                        xhr.status === 400 &&
                                        xhr.responseText
                                    ) {
                                        errorMessage = xhr.responseText;
                                    }
                                }
                                Swal.fire("Error", errorMessage, "error");
                                $("#table-account-payable")
                                    .DataTable()
                                    .ajax.reload(null, false);
                            },
                        });
                    }
                });
            }
        });
    });

    $("#table-account-payable tbody").on("click", "td.dt-control", function () {
        var table = $("#table-account-payable").DataTable();
        var tr = $(this).closest("tr");
        var row = table.row(tr);
        var icon = $(this).find(".toggle-icon");

        if (row.child.isShown()) {
            // Row is already open - close it
            row.child.hide();
            tr.removeClass("shown");
            icon.removeClass("fa-minus-square").addClass("fa-plus-square");
        } else {
            // Open this row
            row.child("Loading details...").show();
            tr.addClass("shown");
            icon.removeClass("fa-plus-square").addClass("fa-minus-square");

            // Fetch additional details from the server via AJAX
            var rowData = row.data();
            $.ajax({
                url: "/accounting/account-payable/detail",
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
        document.cookie =
            "filter_ap=" + encodeURIComponent($("#filter").val()) + "; path=/";
        document.cookie =
            "textfilter_ap=" +
            encodeURIComponent($("#textfilter").val()) +
            "; path=/";
        document.cookie =
            "suppliername_ap=" +
            encodeURIComponent($("#suppliername").val()) +
            "; path=/";
        document.cookie =
            "textfiltersupplier_ap=" +
            encodeURIComponent($("#textfiltersupplier").val()) +
            "; path=/";
        document.cookie =
            "date_from_ap=" +
            encodeURIComponent($("#date_from").val()) +
            "; path=/";
        document.cookie =
            "date_to_ap=" +
            encodeURIComponent($("#date_to").val()) +
            "; path=/";

        $("#table-account-payable").DataTable().ajax.reload();
    });

    function loadCookiesToFilters() {
        function getCookie(name) {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2)
                return decodeURIComponent(parts.pop().split(";").shift());
            return "";
        }

        $("#filter").val(getCookie("filter_ap"));
        $("#textfilter").val(getCookie("textfilter_ap"));
        $("#suppliername").val(getCookie("suppliername_ap"));
        $("#textfiltersupplier").val(getCookie("textfiltersupplier_ap"));
        $("#date_from").val(getCookie("date_from_ap"));
        $("#date_to").val(getCookie("date_to_ap"));

        if (
            getCookie("filter_ap") ||
            getCookie("textfilter_ap") ||
            getCookie("suppliername_ap") ||
            getCookie("textfiltersupplier_ap") ||
            getCookie("date_from_ap") ||
            getCookie("date_to_ap")
        ) {
            setTimeout(function () {
                $("#table-account-payable").DataTable().ajax.reload();
            }, 0);
        }
    }

    loadCookiesToFilters();

    $("#status").on("change", function () {
        $("#table-account-payable").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        $("#suppliername").val("");
        $("#textfiltersupplier").val("");
        $("#date_from").val("");
        $("#date_to").val("");
        $("#table-account-payable").DataTable().ajax.reload();

        document.cookie =
            "filter_ap=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "textfilter_ap=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "suppliername_ap=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "textfiltersupplier_ap=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "date_from_ap=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "date_to_ap=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    });
});

$(document).on("click", ".voucher-link", function () {
    const voucherNumber = $(this).data("voucher");
    const id = $(this).data("id");
    const currentDate = $(this).data("date");

    $("#modal-voucher-number").text(voucherNumber);
    $("#voucher-id").val(id);
    $("#voucherPrefix").val(voucherNumber.split("/")[0]);

    if (currentDate) {
        $("#voucherDate").val(currentDate);
    }

    $("#voucherDate").removeClass("is-invalid");
    $("#voucherPrefix").removeClass("is-invalid");

    $("#voucher-preview").text("-");
    $("#duplicate-status").hide();

    if ($("#voucherDate").val()) {
        generateVoucherPreview();
    }
});

function generateVoucherPreview() {
    const id = $("#voucher-id").val();
    const voucherDate = $("#voucherDate").val();
    const voucherPrefix = $("#voucherPrefix").val();

    if (!id || !voucherDate) {
        $("#voucher-preview").text("-");
        $("#duplicate-status").hide();
        return;
    }

    $("#preview-loading").show();
    $("#duplicate-status").hide();

    $.post("/accounting/account-payable/voucher-number/preview", {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: id,
        voucherDate: voucherDate,
        voucherNumberPrefix: voucherPrefix,
    })
        .done(function (response) {
            if (response.status) {
                $("#voucher-preview").text(response.preview_voucher_number);

                const statusBadge = $("#duplicate-badge");
                const statusContainer = $("#duplicate-status");

                if (response.is_duplicate) {
                    statusBadge
                        .removeClass("badge-success badge-warning")
                        .addClass("badge-danger")
                        .text("DUPLICATE");
                    statusContainer.show();

                    Swal.fire({
                        icon: "error",
                        title: "Duplicate Voucher Number",
                        text: "The preview shows a duplicate voucher number. Please change the date or prefix.",
                    });

                    $("#btn-save-voucher").prop("disabled", true);
                } else if (response.is_changed) {
                    statusBadge
                        .removeClass("badge-danger badge-warning")
                        .addClass("badge-success")
                        .text(
                            response.month_year_changed
                                ? "NEW NUMBER"
                                : "AVAILABLE"
                        );
                    statusContainer.show();

                    $("#btn-save-voucher").prop("disabled", false);
                } else {
                    statusBadge
                        .removeClass("badge-danger badge-success")
                        .addClass("badge-warning")
                        .text("NO CHANGE");
                    statusContainer.show();

                    $("#btn-save-voucher").prop("disabled", false);
                }
            } else {
                $("#voucher-preview").text("Error generating preview");
                $("#duplicate-status").hide();
                $("#btn-save-voucher").prop("disabled", true);
            }
        })
        .fail(function () {
            $("#voucher-preview").text("Error generating preview");
            $("#duplicate-status").hide();
            $("#btn-save-voucher").prop("disabled", true);
        })
        .always(function () {
            $("#preview-loading").hide();
        });
}

$(document).on("change", "#voucherDate", function () {
    generateVoucherPreview();
});

$(document).on("input", "#voucherPrefix", function () {
    clearTimeout($(this).data("timeout"));
    $(this).data(
        "timeout",
        setTimeout(function () {
            generateVoucherPreview();
        }, 500)
    );
});

$("#voucherModal").on("hidden.bs.modal", function () {
    $("#voucher-preview").text("-");
    $("#duplicate-status").hide();
    $("#preview-loading").hide();
    $("#btn-save-voucher").prop("disabled", false).text("Save changes");
    $("#voucherDate, #voucherPrefix").removeClass("is-invalid");
});

$(function () {
    $("#suppliername").initializeAutocomplete(
        "/master-data/supplier/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#textfiltersupplier").val(item.value);
            $("#textfiltersupplier").trigger("change");
        }
    );

    $("#suppliername").on("input", function () {
        if ($(this).val().trim() === "") {
            $("#textfiltersupplier").val("");
        }
    });
});

$(function () {
    $("#btn-save-voucher").on("click", function () {
        const voucherDate = $("#voucherDate").val();

        if (!voucherDate) {
            $("#voucherDate").addClass("is-invalid");
            Swal.fire({
                icon: "warning",
                title: "Validation Error",
                text: "Please select a date.",
            });
            return;
        } else {
            $("#voucherDate").removeClass("is-invalid");
        }

        const duplicateBadge = $("#duplicate-badge");
        if (duplicateBadge.hasClass("badge-danger")) {
            Swal.fire({
                icon: "error",
                title: "Duplicate Voucher Number",
                text: "The preview shows a duplicate voucher number. Please change the date or prefix.",
            });
            return;
        }

        const formData = {
            _token: $('meta[name="csrf-token"]').attr("content"),
            id: $("#voucher-id").val(),
            voucherNumberPrefix: $("#voucherPrefix").val(),
            voucherDate: voucherDate,
        };

        const originalText = $(this).text();
        $(this).prop("disabled", true).text("Updating...");

        $.post(
            "/accounting/account-payable/voucher-number/update",
            formData,
            function (response) {
                if (response.status) {
                    if (response.new_voucher_number) {
                        $("#modal-voucher-number").text(
                            response.new_voucher_number
                        );
                        $("#voucher-preview").text(response.new_voucher_number);
                    }

                    Swal.fire({
                        icon: "success",
                        title: "Voucher Updated Successfully!",
                        html:
                            response.message +
                            (response.new_voucher_number
                                ? `<br><br><strong>New Voucher Number:</strong> ${response.new_voucher_number}`
                                : ""),
                        timer: 3000,
                        showConfirmButton: true,
                        confirmButtonText: "OK",
                    });

                    $("#table-account-payable")
                        .DataTable()
                        .ajax.reload(null, false);
                    $("#voucherModal").modal("hide");
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Update Failed",
                        text: response.message,
                    });
                }
            }
        )
            .fail(function (xhr) {
                console.error(xhr.responseText);
                let errorMessage = "Error occurred while updating.";

                try {
                    const errorData = JSON.parse(xhr.responseText);
                    if (errorData.message) {
                        errorMessage = errorData.message;
                    }
                } catch (e) { }

                Swal.fire({
                    icon: "error",
                    title: "Request Failed",
                    text: errorMessage,
                });
            })
            .always(function () {
                $("#btn-save-voucher")
                    .prop("disabled", false)
                    .text(originalText);
            });
    });
});
