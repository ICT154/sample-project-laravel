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
 */
function addNewRow(
    id = null,
    accountId = "",
    accountName = "",
    description = "",
    debit = 0,
    credit = 0
) {
    const uniqueSuffix = Date.now() + "-" + Math.floor(Math.random() * 1000);
    const uniqueDebitId = `input-debit-${uniqueSuffix}`;
    const uniqueCreditId = `input-credit-${uniqueSuffix}`;

    const newRow = table.row
        .add([
            `<button class="btn btn-danger btn-sm btn-delete-journal-transaction-detail"><i class="fa fa-trash" aria-hidden="true"></i></button>`,
            `<input type="hidden" name="id" class="detail-id" value="${id || ""
            }">
             <input type="hidden" name="accountid" class="detail-account-id" value="${accountId || ""
            }">
             <input type="text" name="accountname" class="form-control detail-account-name" value="${accountName}">`,

            `<textarea name="description" class="form-control">${description}</textarea>`,
            `<input type="hidden" name="debit" class="form-control text-right detail-debit" id="${uniqueDebitId}" value="${debit}">
            <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueDebitId}">`,

            `<input type="hidden" name="credit" class="form-control text-right detail-credit" id="${uniqueCreditId}" value="${credit}">
            <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueCreditId}">`,
        ])
        .draw()
        .node();

    $(newRow)
        .find(".detail-account-name")
        .initializeAutocomplete(
            "/master-data/chart-of-account/autocomplete",
            2,
            function (item) {
                $(this).val(item.label);
                $(this)
                    .closest("tr")
                    .find('input[name="accountid"]')
                    .val(item.id);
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
                    const lastRow = $(
                        "#table-journal-transaction-detail tbody tr:last"
                    );
                    lastRow.find('input[name="accountname"]').focus();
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
            item.id,
            item.chart_of_account_id,
            item.account_number + " - " + item.account_name,
            item.description ?? "",
            item.debit,
            item.credit
        );
    });
}

/**
 * Calculate subtotal, discount, tax and total.
 * Set all input values.
 */
function calculateTotal() {
    let totalDebit = 0;
    let totalCredit = 0;

    table.rows().every(function () {
        const row = $(this.node());

        const debit = parseFloat(row.find('input[name="debit"]').val());
        const credit = parseFloat(row.find('input[name="credit"]').val());

        totalDebit += debit;
        totalCredit += credit;
    });

    $("#totaldebit").val(totalDebit);
    $("#totalcredit").val(totalCredit);
}

function saveJournalTransaction() {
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

    if (
        parseFloat($("#totaldebit").val()) !==
        parseFloat($("#totalcredit").val())
    ) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Total debit must be equal to total credit.",
        });
        return;
    }

    const journalTransaction = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        date: $("#date").val(),
        total: $("#totaldebit").val(),
        company: companyId,
        note: $("#note").val(),
        details: [],
    };

    if (table.rows().count() < 2) {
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
            !row.find('input[name="accountid"]').val() ||
            row.find('input[name="accountid"]').val() == ""
        ) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select an account from the autocomplete.",
            });
            hasInvalidItem = true;
            return false;
        }

        const debit = parseFloat(row.find('input[name="debit"]').val()) || 0;
        const credit = parseFloat(row.find('input[name="credit"]').val()) || 0;

        if (debit > 0 && credit > 0) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please fill only one of Debit or Credit, not both.",
            });
            hasInvalidItem = true;
            return false;
        }

        journalTransaction.details.push({
            accountid: row.find('input[name="accountid"]').val(),
            accountname: row.find('input[name="accountname"]').val(),
            description: row.find('textarea[name="description"]').val(),
            debit: debit,
            credit: credit,
            id: row.find('input[name="id"]').val() || null,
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
        url: $("#form-journal-transaction").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(journalTransaction),
        contentType: "application/json",
        success: function (response) {
            (async () => {
                if (response.success === true) {
                    await Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: "Account Mutation Saved Successfully!",
                    });
                    window.location.href = "/accounting/journal-transaction";
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text:
                            response.message ||
                            "Failed to save account mutation.",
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
    table = $("#table-journal-transaction-detail").DataTable({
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

// Change event listener
$(function () {
    $("#table-journal-transaction-detail").on("change", ":input", function () {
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
    //         addNewRow();
    //     }
    // });

    $("#btn-cancel").on("click", function () {
        window.location.href = "/accounting/journal-transaction";
    });

    $(document).on(
        "click",
        ".btn-delete-journal-transaction-detail",
        function () {
            const row = $(this).closest("tr");
            const rowIndex = table.row(row).index();
            if (rowIndex === undefined) {
                return;
            }

            table.row(rowIndex).remove().draw();
            calculateTotal();
        }
    );
});

// Submit event listener
$(function () {
    initAutoNumericInputs(document, true);

    $("#form-journal-transaction").on("submit", function (e) {
        e.preventDefault();

        Swal.fire({
            title: "Please wait...",
            text: "Saving journal transaction.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        const total = calculateTotal();
        saveJournalTransaction();
    });
});
