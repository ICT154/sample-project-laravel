$(function () {
    const params = new URLSearchParams(window.location.search);
    let companyId = $('meta[name="company-id"]').attr("content");


    const { dataTable, loader } = initDataTableWithLoader("#table-journal-transaction", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/accounting/journal-transaction/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.filter = $("#filter").val();
                data.textfilter = $("#textfilter").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
            },
            dataSrc: function (json) {
                $("#total-footer").text(json.summary.total);
                return json.data;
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
            {
                data: "number",
                name: "number",
                className: "text-center",
            },
            {
                data: "voucher_number",
                name: "voucher_number",
                className: "text-center",
            },
            { data: "total", name: "total", className: "text-right" },
            { data: "created_by", name: "created_by" },
            { data: "updated_by", name: "updated_by" }
        ],
    });

    $("#btn-add-journal-transaction").on("click", function () {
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

        window.location.href = "/accounting/journal-transaction/create";
    });

    $(document).on("click", ".btn-edit-journal-transaction", function () {
        let encryptedId = $(this).data("id");
        window.location.href = `/accounting/journal-transaction/${encodeURIComponent(
            encryptedId
        )}/edit`;
    });

    $(document).on("click", ".btn-delete-journal-transaction", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to delete this accounting order?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/accounting/journal-transaction/${encodeURIComponent(
                        encryptedId
                    )}/destroy`,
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
                                "Journal has been deleted.",
                                "success"
                            );
                        }

                        $("#table-journal-transaction")
                            .DataTable()
                            .ajax.reload(null, false);
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                        Swal.fire(
                            "Error!",
                            "Failed to delete journal.",
                            "error"
                        );
                    },
                });
            }
        });
    });

    $(document).on("click", ".btn-print-journal-transaction", function () {
        let encryptedId = $(this).data("id");
        window.open(
            `/accounting/journal-transaction/${encodeURIComponent(
                encryptedId
            )}/print`
        );
    });

    $(document).on("click", ".btn-post-journal-transaction", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");

        Swal.fire({
            title: `Are you sure you want to ${status} this accounting order?`,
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
                            url: `/accounting/journal-transaction/${encodeURIComponent(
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
                                        "Journal status has been updated.",
                                        "success"
                                    );
                                    $("#table-journal-transaction")
                                        .DataTable()
                                        .ajax.reload(null, false);
                                }
                            },
                            error: function (xhr, status, error) {
                                console.error(xhr.responseText);
                                Swal.fire(
                                    "Error!",
                                    "Failed to update journal status.",
                                    "error"
                                );
                            },
                        });
                    }
                });
            }
        });
    });

    $(document).on("click", ".btn-create-accounting-invoice", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: `Are you sure you want to create a accounting invoice?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/accounting/journal-transaction/${encodeURIComponent(
                        encryptedId
                    )}/invoice`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                            "content"
                        ),
                    },
                    success: function (response) {
                        if (response.status == "success") {
                            Swal.fire(
                                "Created!",
                                "Purchase invoice has been created.",
                                "success"
                            );
                            $("#table-journal-transaction")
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

    $("#table-journal-transaction tbody").on(
        "click",
        "td.dt-control",
        function () {
            var table = $("#table-journal-transaction").DataTable();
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
                    url: "/accounting/journal-transaction/detail",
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
});

$("#btn-search").on("click", function () {
    document.cookie =
        "filter_jt=" + encodeURIComponent($("#filter").val()) + "; path=/";
    document.cookie =
        "textfilter_jt=" +
        encodeURIComponent($("#textfilter").val()) +
        "; path=/";
    document.cookie =
        "date_from_jt=" +
        encodeURIComponent($("#date_from").val()) +
        "; path=/";
    document.cookie =
        "date_to_jt=" + encodeURIComponent($("#date_to").val()) + "; path=/";
    $("#table-journal-transaction").DataTable().ajax.reload();
});

function loadCookiesToFilters() {
    function getCookie(name) {
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2)
            return decodeURIComponent(parts.pop().split(";").shift());
        return "";
    }

    $("#filter").val(getCookie("filter_jt"));
    $("#textfilter").val(getCookie("textfilter_jt"));
    $("#date_from").val(getCookie("date_from_jt"));
    $("#date_to").val(getCookie("date_to_jt"));

    if (
        getCookie("filter_jt") ||
        getCookie("textfilter_jt") ||
        getCookie("date_from_jt") ||
        getCookie("date_to_jt")
    ) {
        setTimeout(function () {
            $("#table-journal-transaction").DataTable().ajax.reload();
        }, 0);
    }
}

$(function () {
    loadCookiesToFilters();
});

$("#status").on("change", function () {
    $("#table-journal-transaction").DataTable().ajax.reload();
});

$("#btn-reset").on("click", function () {
    $("#filter").val("");
    $("#textfilter").val("");
    $("#date_from").val("");
    $("#date_to").val("");
    $("#table-journal-transaction").DataTable().ajax.reload();

    document.cookie =
        "filter_jt=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
    document.cookie =
        "textfilter_jt=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
    document.cookie =
        "date_from_jt=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
    document.cookie =
        "date_to_jt=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC";
});

$(document).on("click", ".voucher-link", function () {
    const voucherNumber = $(this).data("voucher");
    const id = $(this).data("id");

    $("#modal-voucher-number").text(voucherNumber);
    $("#voucher-id").val(id);
    $("#voucherPrefix").val(voucherNumber.split("/")[0]); // ambil prefix awal
});

$("#btn-export").on("click", function () {
    let filters = {
        start: $("#date_from").val(),
        end: $("#date_to").val(),
        search: $("#textfilter").val(),
        status: $("#filter").val(),
    };

    let queryString = $.param(filters);
    window.location.href = "/accounting/journal-transaction/excel?" + queryString;
});

$(function () {
    $("#btn-save-voucher").on("click", function () {
        const $btn = $(this);
        $btn.prop("disabled", true);

        const formData = {
            _token: $('meta[name="csrf-token"]').attr("content"),
            id: $("#voucher-id").val(),
            voucherNumberPrefix: $("#voucherPrefix").val(),
        };

        $.post(
            "/accounting/journal-transaction/voucher-number/update",
            formData,
            function (response) {
                if (response.status) {
                    Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: response.message,
                        timer: 2000,
                        showConfirmButton: false,
                    });
                    $("#table-journal-transaction")
                        .DataTable()
                        .ajax.reload(null, false);
                    $("#voucherModal").modal("hide");
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: response.message,
                    });
                }
                $btn.prop("disabled", false);
            }
        ).fail(function (xhr) {
            console.error(xhr.responseText);
            Swal.fire({
                icon: "error",
                title: "Request Failed",
                text: "Error occurred while updating.",
            });
            $btn.prop("disabled", false);
        });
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

    $.post("/accounting/journal-transaction/voucher-number/preview", {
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
            "/accounting/journal-transaction/voucher-number/update",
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

                    $("#table-journal-transaction")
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
