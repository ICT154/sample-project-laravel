console.log("heh");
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
    number = "",
    description = "",
    totalDebit = 0,
    totalCredit = 0,
    itsid = null
) {
    const newRow = table.row
        .add([
            `<button class="btn btn-danger btn-sm btn-delete-account-mutation-detail"><i class="fa fa-trash" aria-hidden="true"></i></button>`,
            `<input type="hidden" name="id" class="detail-id" value="${id || ""
            }">
            <input type="hidden" name="itsid" class="detail-itsid" value="${itsid || ""
            }">
             <input type="text" name="number" class="form-control detail-number" value="${number}"  placeholder="Enter account number (from autocomplete)">`,
            `<input type="text" name="name" class="form-control detail-name" value="${name}"  placeholder="Enter account name">`,
            `<input type="text" name="description" class="form-control detail-description" value="${description}"  placeholder="Enter description">`,
            `<input type="number" name="totaldebit" class="form-control text-right detail-total-debit" value="${totalDebit}">`,
            `<input type="number" name="totalcredit" class="form-control text-right detail-total-credit" value="${totalCredit}">`,
        ])
        .draw()
        .node();

    $(newRow)
        .find(".detail-number")
        .initializeAutocomplete(
            "/master-data/chart-of-account/autocomplete",
            2,
            function (item) {
                $(this).val(item.number);
                $(this).closest("tr").find('input[name="id"]').val(item.id);
                $(this).closest("tr").find('input[name="name"]').val(item.name);
            }
        );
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
            item.account_number,
            item.description,
            item.total_debit,
            item.total_credit,
            item.id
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
        const debit = parseInt(row.find('input[name="totaldebit"]').val());
        const credit = parseInt(row.find('input[name="totalcredit"]').val());
        totalDebit += debit;
        totalCredit += credit;
    });

    $("#totaldebit").val(totalDebit);
    $("#totalcredit").val(totalCredit);
    return 0;
}

function saveAccountMutation() {
    console.log("save account mutation");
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

    const accountMutation = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        date: $("#date").val(),
        note: $("#note").val(),
        totalDebit: $("#totaldebit").val(),
        totalCredit: $("#totalcredit").val(),
        companyId: companyId,
        details: [],
    };

    console.log(table);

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

        accountMutation.details.push({
            number: row.find('input[name="number"]').val(),
            name: row.find('input[name="name"]').val(),
            description: row.find('input[name="description"]').val() || "",
            totalDebit:
                parseFloat(row.find('input[name="totaldebit"]').val()) || 0,
            totalCredit:
                parseFloat(row.find('input[name="totalcredit"]').val()) || 0,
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
        url: $("#form-account-mutation").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(accountMutation),
        contentType: "application/json",
        success: function (response) {
            if (window.opener) {
                window.opener.location.reload();
            }

            window.close();
        },
        error: function (xhr) {
            console.error("Error saving Account Mutation:", xhr.responseText);
        },
    });
}

// DataTables configuration
$(function () {
    table = $("#table-account-mutation-detail").DataTable({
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
    $("#table-account-mutation-detail").on("change", ":input", function () {
        calculateTotal();
    });
});

// Click event listener
$(function () {
    $("#btn-add-row").on("click", function () {
        addNewRow();
    });

    $(document).on("keydown", function (e) {
        if (e.key === "F3" || e.keyCode === 114) {
            e.preventDefault();
            addNewRow();
        }
    });

    $("#btn-cancel").on("click", function () {
        if (window.opener) {
            window.opener.location.reload();
        }
        window.close();
    });

    $(document).on("click", ".btn-delete-account-mutation-detail", function () {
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
    $("#form-account-mutation").on("submit", function (e) {
        e.preventDefault();

        const total = calculateTotal();
        saveAccountMutation();
    });
});
