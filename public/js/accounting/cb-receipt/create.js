const params = new URLSearchParams(window.location.search);
setTimeout(() => {
    let companyId = $('meta[name="company-id"]').attr("content");

    if (companyId == "ALL") {
        Swal.fire({
            title: "Please wait...",
            text: "Checking company selection.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        setTimeout(() => {
            Swal.fire({
                icon: "warning",
                title: "You have not selected a company.",
                text: "You will not be able to save before selecting a company.",
            });
        }, 1000);
    }
}, 500);


let table;

/**
 * Add a new row to detail table.
 *
 * @param {*} name Item name (optional, filled for update)
 * @param {*} description Item discount (optional, filled for update)
 * @param {*} total Total (optional, filled for update)
 */
function addNewRow(
    id = null,
    name = "",
    description = "",
    total = 0,
    itsid = null
) {
    const uniqueId =
        "input-total-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
    const newRow = table.row
        .add([
            `<button class="btn btn-danger btn-sm btn-delete-cb-receipt-detail"><i class="fa fa-trash" aria-hidden="true"></i></button>`,
            `<input type="hidden" name="id" class="detail-id" value="${id || ""
            }">
            <input type="hidden" name="itsid" class="detail-itsid" value="${itsid || ""
            }">
            <input type="text" name="name" class="form-control detail-name" value="${name}"  placeholder="Enter account name (from autocomplete)">`,
            `<input type="text" name="description" class="form-control detail-description" value="${description}"  placeholder="Enter description">`,
            `<input type="hidden" name="total" class="form-control text-right detail-total" id="input-total-${uniqueId}" value="${total}">
            <input type="text" class="form-control text-right formatted-input" data-hidden="#input-total-${uniqueId}">`,
        ])
        .draw()
        .node();

    $(newRow)
        .find(".detail-name")
        .initializeAutocomplete(
            "/master-data/chart-of-account/autocomplete",
            2,
            function (item) {
                $(this).val(item.name);
                $(this).closest("tr").find('input[name="id"]').val(item.value);
            }
        )
        .focus();

    $(newRow)
        .find(".formatted-input")
        .on("keydown", function (e) {
            if (e.key === "Enter" || e.keyCode === 13) {
                e.preventDefault();
                addNewRow();
                setTimeout(() => {
                    const lastRow = $("#table-cb-receipt-detail tbody tr:last");
                    lastRow.find('input[name="name"]').focus();
                }, 10);
            }
        });

    initAutoNumericInputs(newRow, true);
}

/**
 * Populate table rows if profile exists.
 */
function loadExistingRows(profile) {
    if (!profile || !profile.details) return;

    profile.details.forEach((item) => {
        addNewRow(
            item.account_id,
            item.account_name,
            item.description,
            item.total,
            item.id
        );
    });
}

/**
 * Calculate subtotal, discount, tax and total.
 * Set all input values.
 */
function calculateTotal() {
    let grandTotal = 0;

    table.rows().every(function () {
        const row = $(this.node());
        const total = parseFloat(row.find('input[name="total"]').val());
        grandTotal += total;
    });

    $("#total").val(grandTotal);
    return grandTotal;
}

function saveCBReceipt() {
    // Get company id.
    const params = new URLSearchParams(window.location.search);
    let companyId = $('meta[name="company-id"]').attr("content");


    if (companyId == "ALL") {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please select a company first before saving.",
        });
        return;
    }

    const cbReceipt = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        accountid: $("#account-id").val(),
        accountname: $("#account-name").val(),
        date: $("#date").val(),
        type: $("#type").val(),
        note: $("#note").val(),
        total: $("#total").val(),
        company: companyId,
        from: $("#from").val() || null,
        bank_account_no: $("#bank_account_no").val() || null,
        address: $("#address").val() || null,
        details: [],
    };

    if (table.rows().count() === 0) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please add at least one row before submitting.",
        });
        return;
    }

    let hasInvalidItem = false;
    table.rows().every(function () {
        const row = $(this.node());

        if (
            !row.find('input[name="id"]').val() ||
            row.find('input[name="id"]').val() == ""
        ) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select an item from the autocomplete.",
            });
            hasInvalidItem = true;
            return false;
        }

        cbReceipt.details.push({
            name: row.find('input[name="name"]').val(),
            description: row.find('input[name="description"]').val() || "",
            total: parseFloat(row.find('input[name="total"]').val()) || 0,
            id: row.find('input[name="id"]').val() || null,
            itsid: row.find('input[name="itsid"]').val() || null,
        });
    });

    if (hasInvalidItem) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please add items from autocomplete.",
        });
        return;
    }

    $.ajax({
        url: $("#form-cb-receipt").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(cbReceipt),
        contentType: "application/json",
        success: function (response) {
            console.log(response);
            (async () => {
                if (response.success === true) {
                    await Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: "CB Receipt Saved Successfully!",
                    });
                    window.location.href = "/accounting/cb-receipt";
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: response.message || "Failed to save cb receipt.",
                    });
                }
            })();
        },
        error: function (xhr) {
            let errorMessage = "An error occurred while saving cb receipt.";

            if (xhr.responseJSON && xhr.responseJSON.message) {
                errorMessage = xhr.responseJSON.message;
            }

            Swal.fire({
                icon: "error",
                title: "Error",
                text: errorMessage,
            });
        },
    });
}

// DataTables configuration
$(function () {
    table = $("#table-cb-receipt-detail").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
    });

    $.fn.dataTable.ext.errMode = 'console';

    if (profile) {
        loadExistingRows(profile);
    }
});

// Autocomplete configuration
$(function () {
    $("#account-name").initializeAutocomplete(
        "/master-data/chart-of-account/autocomplete",
        2,
        function (item) {
            $("#account-name").val(item.name);
            $("#account-id").val(item.value);
        }
    );
});

// Change event listener
$(function () {
    $("#table-cb-receipt-detail").on("change", ":input", function () {
        calculateTotal();
    });
});

// Click event listener
$(function () {
    $("#btn-add-row").on("click", function () {
        addNewRow();
    });

    // $(document).on("keydown", function (e) {
    //     if (e.key === "F3" || e.keyCode === 114) {
    //         e.preventDefault();
    //         $("#btn-add-row").trigger("click");
    //     }
    // });

    $("#btn-cancel").on("click", function () {
        window.location.href = "/accounting/cb-receipt";
    });

    $(document).on("click", ".btn-delete-cb-receipt-detail", function () {
        const row = $(this).closest("tr");
        const rowIndex = table.row(row).index();
        if (rowIndex === undefined) {
            return;
        }

        table.row(rowIndex).remove().draw();
        calculateTotal();
    });
});

// Submit event listener
$(function () {
    initAutoNumericInputs(document, true);

    $("#form-cb-receipt").on("submit", function (e) {
        e.preventDefault();

        Swal.fire({
            title: "Please wait...",
            text: "Saving cb receipt.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        const total = calculateTotal();
        saveCBReceipt();
    });
});

$(document).on("change", "#account-name", function () {
    let accountName = $(this).val();
    if (accountName) {
        $("#bank_account_no").val(accountName);
    } else {
        $("#bank_account_no").val("");
    }
});

$(function () {
    $("#companySwitcher").on("change", async function () {
        console.log("Company changed, session cleared.");
        window.location.reload();
    });
});
