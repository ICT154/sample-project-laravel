$(function () {
    const { dataTable, loader } = initDataTableWithLoader("#table-account-receivable", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/accounting/account-receivable/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.filter = $("#filter").val();
                data.textfilter = $("#textfilter").val();
                data.textfiltercustomer = $("#textfiltercustomer").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
            },
            dataSrc: function (json) {
                console.log("AR AJAX response footer", json.summary);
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
            { data: "customer", name: "customer" },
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
            { data: "updated_by", name: "updated_by", className: "text-center" },
        ],
    });

    $("#btn-add-account-receivable").on("click", function () {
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

        window.location.href = "/accounting/account-receivable/create";
    });

    $("#btn-add-account-receivable-bank").on("click", function () {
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

        window.location.href = "/accounting/account-receivable/create/bank";
    });

    $("#btn-add-account-receivable-mix").on("click", function () {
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

        window.location.href = "/accounting/account-receivable/create/mix";
    });

    $(document).on("click", ".btn-edit-account-receivable", function () {
        let encryptedId = $(this).data("id");
        window.location.href = `/accounting/account-receivable/${encodeURIComponent(
            encryptedId
        )}/edit`;
    });

    $(document).on("click", ".btn-delete-account-receivable", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this account receivable?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/accounting/account-receivable/delete/${encodeURIComponent(
                        encryptedId
                    )}`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    success: function (response) {
                        if (response.success) {
                            Swal.fire("Deleted!", response.message, "success");
                            $("#table-account-receivable")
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

    $(document).on("click", ".btn-post-account-receivable", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this account receivable?`,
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
                            url: `/accounting/account-receivable/${encodeURIComponent(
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
                                        response.message ||
                                        "Account receivable status has been updated.",
                                        "success"
                                    );
                                } else {
                                    Swal.fire(
                                        "Error",
                                        response.message ||
                                        "Failed to update account receivable status.",
                                        "error"
                                    );
                                }
                                $("#table-account-receivable")
                                    .DataTable()
                                    .ajax.reload(null, false);
                            },
                            error: function (xhr) {
                                Swal.close();
                                let errorMessage =
                                    "Failed to update account receivable status.";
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
                                $("#table-account-receivable")
                                    .DataTable()
                                    .ajax.reload(null, false);
                            },
                        });
                    }
                });
            }
        });
    });


    $(document).on("click", ".btn-check-account-receivable", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this account receivable?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                promptForPassword(status == "unchecked").then((passwordResult) => {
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
                            url: `/accounting/account-receivable/${encodeURIComponent(
                                encryptedId
                            )}/check`,
                            type: "POST",
                            headers: {
                                "X-CSRF-TOKEN": $(
                                    'meta[name="csrf-token"]'
                                ).attr("content"),
                            },
                            data: {
                                password: passwordResult.value,
                                status: status == "unchecked" ? 0 : 1,
                            },
                            success: function (response) {
                                Swal.close();
                                if (response.status) {
                                    Swal.fire(
                                        "Updated!",
                                        response.message ||
                                        "Account receivable status has been updated.",
                                        "success"
                                    );
                                } else {
                                    Swal.fire(
                                        "Error",
                                        response.message ||
                                        "Failed to update account receivable status.",
                                        "error"
                                    );
                                }
                                $("#table-account-receivable")
                                    .DataTable()
                                    .ajax.reload(null, false);
                            },
                            error: function (xhr) {
                                Swal.close();
                                let errorMessage =
                                    "Failed to update account receivable status.";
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
                                $("#table-account-receivable")
                                    .DataTable()
                                    .ajax.reload(null, false);
                            },
                        });
                    }
                });
            }
        });
    });

    $("#table-account-receivable tbody").on(
        "click",
        "td.dt-control",
        function () {
            var table = $("#table-account-receivable").DataTable();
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
                    url: "/accounting/account-receivable/detail",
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
        }
    );

    $("#btn-search").on("click", function () {
        document.cookie =
            "filter_ar=" + encodeURIComponent($("#filter").val()) + "; path=/";
        document.cookie =
            "textfilter_ar=" +
            encodeURIComponent($("#textfilter").val()) +
            "; path=/";
        document.cookie =
            "customername_ar=" +
            encodeURIComponent($("#customername").val()) +
            "; path=/";
        document.cookie =
            "textfiltercustomer_ar=" +
            encodeURIComponent($("#textfiltercustomer").val()) +
            "; path=/";
        document.cookie =
            "date_from_ar=" +
            encodeURIComponent($("#date_from").val()) +
            "; path=/";
        document.cookie =
            "date_to_ar=" +
            encodeURIComponent($("#date_to").val()) +
            "; path=/";
        $("#table-account-receivable").DataTable().ajax.reload();
    });

    function loadCookiesToFilters() {
        function getCookie(name) {
            const value = `; ${document.cookie}`;
            const parts = value.split(`; ${name}=`);
            if (parts.length === 2)
                return decodeURIComponent(parts.pop().split(";").shift());
            return "";
        }

        $("#filter").val(getCookie("filter_ar"));
        $("#textfilter").val(getCookie("textfilter_ar"));
        $("#customername").val(getCookie("customername_ar"));
        $("#textfiltercustomer").val(getCookie("textfiltercustomer_ar"));
        $("#date_from").val(getCookie("date_from_ar"));
        $("#date_to").val(getCookie("date_to_ar"));

        if (
            getCookie("filter_ar") ||
            getCookie("textfilter_ar") ||
            getCookie("customername_ar") ||
            getCookie("textfiltercustomer_ar") ||
            getCookie("date_from_ar") ||
            getCookie("date_to_ar")
        ) {
            setTimeout(function () {
                $("#table-account-receivable").DataTable().ajax.reload();
            }, 0);
        }
    }

    loadCookiesToFilters();

    $("#status").on("change", function () {
        $("#table-account-receivable").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        $("#customername").val("");
        $("#textfiltercustomer").val("");
        $("#date_from").val("");
        $("#date_to").val("");
        setTimeout(function () {
            $("#table-account-receivable").DataTable().ajax.reload();
        }, 0);

        document.cookie =
            "filter_ar=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "textfilter_ar=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "customername_ar=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "textfiltercustomer_ar=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "date_from_ar=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        document.cookie =
            "date_to_ar=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    });
});

$(function () {
    $("#customername").initializeAutocomplete(
        "/master-data/customer/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#textfiltercustomer").val(item.value);
            $("#textfiltercustomer").trigger("change");
        }
    );

    $("#customername").on("input", function () {
        if ($(this).val().trim() === "") {
            $("#textfiltercustomer").val("");
        }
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

    // Show loading
    $("#preview-loading").show();
    $("#duplicate-status").hide();

    $.post("/accounting/account-receivable/voucher-number/preview", {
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

// Reset modal when closed
$("#voucherModal").on("hidden.bs.modal", function () {
    $("#voucher-preview").text("-");
    $("#duplicate-status").hide();
    $("#preview-loading").hide();
    $("#btn-save-voucher").prop("disabled", false).text("Save changes");
    $("#voucherDate, #voucherPrefix").removeClass("is-invalid");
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
            "/accounting/account-receivable/voucher-number/update",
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

                    $("#table-account-receivable")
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

$("#btn-export-excel").on("click", function () {
    const params = {
        filter: $("#filter").val(),
        textfilter: $("#textfilter").val(),
        textfiltercustomer: $("#textfiltercustomer").val(),
        date_from: $("#date_from").val(),
        date_to: $("#date_to").val(),
        status: $("#status").val(),
        company_id: new URLSearchParams(window.location.search).get(
            "company_id"
        ),
        _token: $('meta[name="csrf-token"]').attr("content"),
    };

    Swal.fire({
        title: "Exporting...",
        html: "Please wait while we generate the Excel file.",
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        },
    });

    $.ajax({
        url: "/accounting/account-receivable/export-excel",
        type: "POST",
        data: params,
        xhrFields: {
            responseType: "blob",
        },
        success: function (data, status, xhr) {
            Swal.close();
            const disposition = xhr.getResponseHeader("Content-Disposition");
            let filename = "account-receivable.xlsx";
            if (disposition && disposition.indexOf("filename=") !== -1) {
                filename = disposition.split("filename=")[1].replace(/"/g, "");
            }
            const blob = new Blob([data], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            });
            const link = document.createElement("a");
            link.href = window.URL.createObjectURL(blob);
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        },
        error: function () {
            Swal.close();
            Swal.fire({
                icon: "error",
                title: "Export Failed",
                text: "Failed to export Excel file.",
            });
        },
    });
});

$("#btn-generate-ar-report").on("click", function () {
    const params = {
        filter: $("#filter").val(),
        textfilter: $("#textfilter").val(),
        textfiltercustomer: $("#textfiltercustomer").val(),
        date_from: $("#date_from").val(),
        date_to: $("#date_to").val(),
        status: $("#status").val(),
        company_id: $("#companySwitcher").val(),
        _token: $('meta[name="csrf-token"]').attr("content"),
    };

    const query = $.param(params);
    window.open("/accounting/account-receivable/generate-ar-report?" + query, "_blank");
});
