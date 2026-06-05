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
 * Calculate subtotal, discount, tax and total.
 * Set all input values.
 */
function calculateTotal() {
    let total_amount = 0;
    let total_payment = 0;
    let total_remaining = 0;

    $("#table-account-receivable-detail tbody tr").each(function () {
        const row = $(this);

        // Get values from input fields
        var rowTotal =
            parseFloat(row.find('input[name="total_detail"]').val()) || 0;
        const payment =
            parseFloat(row.find('input[name="payment"]').val()) || 0;
        const type = row.find('input[name="type"]').val() || "salesinvoice";

        // Validate payment
        if (type == "salesinvoice" && (payment < 0 || payment > rowTotal)) {
            Swal.fire({
                title: "Invalid Payment",
                text: "Payment cannot be negative or greater than the total amount.",
                icon: "error",
                confirmButtonText: "OK",
            });
            row.find('input[name="payment"]').val(0);
            row.find('input[name="remaining"]').val(rowTotal);
            return;
        }

        let remaining = 0;
        // alert(type);
        if (type == "salesinvoice") {
            // Calculate remaining amount
            remaining = rowTotal - payment;

            // Update remaining field
            row.find('input[name="remaining"]').val(remaining);
        }
        if (type == "salesreturn") {
            rowTotal = -Math.abs(rowTotal);
            // alert(rowTotal);

        }
        // Add to totals
        total_amount += rowTotal;
        total_payment += payment;
        total_remaining += remaining;
    });

    // Update all total fields
    $("#total-amount").val(total_amount);
    $("#total-payment").val(total_payment);
    $("#total-remaining").val(total_remaining);
    $("#total").val(total_remaining);

    // Update formatted inputs
    $('input[data-hidden="#total-amount"]').val(formatCurrency(total_amount));
    $('input[data-hidden="#total-payment"]').val(formatCurrency(total_payment));
    $('input[data-hidden="#total-remaining"]').val(
        formatCurrency(total_remaining)
    );
    $('input[data-hidden="#total"]').val(formatCurrency(total_remaining));

    // Update mix type values if needed
    updateMixTypeCalculation(total_payment);

    return total_payment;
}

// Helper function to format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat("id-ID", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(amount);
}

// Update mix type calculation
function updateMixTypeCalculation(total_payment) {
    const type = $("#type").val();
    if (type === "mix") {
        const valueCash = parseFloat($("#value-cash").val()) || 0;
        const valueBank = parseFloat($("#value-bank").val()) || 0;
        const mixTotal = valueCash + valueBank;

        // Validate that cash + bank equals total payment
        if (Math.abs(mixTotal - total_payment) > 0.01 && total_payment > 0) {
            // Auto-adjust bank value to match total payment
            const adjustedBank = total_payment - valueCash;
            if (adjustedBank >= 0) {
                $("#value-bank").val(adjustedBank.toFixed(2));
            }
        }
    }
}

function updateSelectedCount() {
    const selectedCount = $(".row-checkbox:checked").length;
    $("#selected-count").text(selectedCount);

    if (selectedCount > 0) {
        $("#btn-delete-selected").show();
    } else {
        $("#btn-delete-selected").hide();
    }
}

// Delete selected items
function deleteSelectedItems() {
    const selectedIds = [];
    $(".row-checkbox:checked").each(function () {
        selectedIds.push($(this).data("id"));
    });

    if (selectedIds.length === 0) {
        Swal.fire({
            icon: "warning",
            title: "No Items Selected",
            text: "Please select at least one item to delete.",
        });
        return;
    }

    Swal.fire({
        title: "Delete Selected Items",
        text: `Are you sure you want to delete ${selectedIds.length} selected item(s)?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete them!",
        cancelButtonText: "Cancel",
    }).then((result) => {
        if (result.isConfirmed) {
            $(".row-checkbox:checked").each(function () {
                const row = $(this).closest("tr");
                const id = $(this).data("id");

                deleteAccountReceivableLoV(id, row);
            });

            $("#select-all").prop("checked", false);
            updateSelectedCount();
            calculateTotal();
        }
    });
}
function saveAccountReceivable() {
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

    const AccountReceivable = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        voucher_number: $("#voucher-number").val(),
        chart_of_account_id: $("#chart-of-account").val(),
        chart_of_account_id_cash: $("#chart-of-account-cash").val(),
        chart_of_account_id_bank: $("#chart-of-account-bank").val(),
        type: $("#type").val(),
        customerid: $("#customer-id").val(),
        customer: $("#customer").val(),
        date: $("#date").val(),
        note: $("#note").val(),
        total: parseFloat($("#total-amount").val()) || 0,
        total_payment: parseFloat($("#total-payment").val()) || 0,
        total_remaining: parseFloat($("#total-remaining").val()) || 0,
        value_cash: parseFloat($("#value-cash").val()) || 0,
        value_bank: parseFloat($("#value-bank").val()) || 0,
        details: [],
    };

    if (
        !AccountReceivable.chart_of_account_id &&
        !AccountReceivable.chart_of_account_id_cash
    ) {
        swal.fire({
            title: "Missing Chart of Account",
            text: "Please select a chart of account.",
            icon: "warning",
        });
        return;
    }

    // Validate mix type calculation
    if (AccountReceivable.type === "mix") {
        const mixTotal =
            AccountReceivable.value_cash + AccountReceivable.value_bank;
        if (Math.abs(mixTotal - AccountReceivable.total_payment) > 0.01) {
            swal.fire({
                title: "Invalid Mix Calculation",
                text: "Cash + Bank values must equal total payment amount.",
                icon: "warning",
            });
            return;
        }
    }

    let grandTotal = 0;
    let grandPayment = 0;
    const invoiceNumbers = [];
    let hasDuplicate = false;

    $("#table-account-receivable-detail tbody tr").each(function () {
        const invoiceInput = $(this).find('input[name="invoice_number"]');
        const invoiceNumber = invoiceInput.length
            ? (invoiceInput.val() || "").trim()
            : "";
        if (invoiceNumber === "") {
            swal.fire({
                title: "Empty Row",
                text: "Please fill in all required fields in the row.",
                icon: "warning",
            });
            return false;
        }

        // Check for duplicate invoice number
        if (invoiceNumbers.includes(invoiceNumber)) {
            hasDuplicate = true;
            return false;
        }
        invoiceNumbers.push(invoiceNumber);

        const row = $(this);
        const item = {
            id: row.data("id") || null,
            invoice_number: row
                .find('input[name="invoice_number"]')
                .val()
                .trim(),
            invoice_date: row.find('input[name="invoice_date"]').val().trim(),
            total:
                parseFloat(row.find('input[name="total_detail"]').val()) || 0,
            payment: parseFloat(row.find('input[name="payment"]').val()) || 0,
            remaining:
                parseFloat(row.find('input[name="remaining"]').val()) || 0,
            debit: parseFloat(row.find('input[name="debit"]').val()) || 0,
            debitid: row.find('input[name="debitid"]').val(),
            type: row.find('input[name="type"]').val() || "salesinvoice",
        };

        if (item.invoice_number && item.invoice_date && item.total) {
            AccountReceivable.details.push(item);
            grandTotal += item.total;
            grandPayment += item.payment;
        }
    });

    if (hasDuplicate) {
        swal.fire({
            icon: "error",
            title: "Duplicate Invoice",
            text: "There are duplicate invoice numbers in the details. Please check and remove duplicates.",
        });
        return;
    }

    if (AccountReceivable.details.length === 0) {
        swal.fire({
            title: "No Details",
            text: "Please add at least one account receivable detail.",
            icon: "warning",
        });
        return;
    }

    // Use calculated totals
    AccountReceivable.total = grandTotal;
    AccountReceivable.total_payment = grandPayment;
    AccountReceivable.total_remaining = grandTotal - grandPayment;

    $.ajax({
        url: $("#form-account-receivable").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(AccountReceivable),
        contentType: "application/json",
        processData: false,
        success: function (response) {
            (async () => {
                if (response.status === true) {
                    await clearSession("accountReceivable_");
                    await Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: "Account Receivable Saved Successfully!",
                    });
                    window.location.href = "/accounting/account-receivable";
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text:
                            response.message ||
                            "Failed to save account receivable.",
                    });
                }
            })();
        },
        error: function (xhr) {
            let errorMessage =
                "An error occurred while saving account receivable.";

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

function loadAccountReceivableLoV(customerId, customerName = "") {
    if (!customerId) {
        customerId = $("#customer-id").val();
    }
    // if (profile) return;

    // Load customer based on session.
    if (customerName != "") {
        $("#customer-id").val(customerId);
        $("#customer").val(customerName);
    }

    $.ajax({
        url: "/accounting/account-receivable/lov/get/" + customerId,
        type: "GET",
        success: function (response) {
            // if data is empty, show alert
            if (response.data.length === 0) {
                swal.fire({
                    toast: true,
                    position: "top-end",
                    icon: "info",
                    title: "No account receivable items found for this customer.",
                    showConfirmButton: false,
                    timer: 3000,
                    timerProgressBar: true,
                });
            } else {
                let tableBody = $("#table-account-receivable-detail tbody");
                if (profile && profile.items) {

                } else {
                    tableBody.empty();
                }
                let totalAmount = 0;
                let totalPayment = 0;
                let totalRemaining = 0;

                const existingInvoiceNumbers = new Set();
                tableBody.find('input[name="invoice_number"]').each(function () {
                    existingInvoiceNumbers.add($(this).val());
                });

                response.data.forEach(function (item) {
                    if (existingInvoiceNumbers.has(item.sales_invoice_number)) {
                        swal.fire({
                            toast: true,
                            position: "top-end",
                            icon: "info",
                            title: `Sales invoice number "${item.sales_invoice_number}" was skipped because it is already in the table.`,
                            showConfirmButton: false,
                            timer: 2500,
                            timerProgressBar: true,
                        });
                        return;
                    }

                    let rowTotal = item.total;
                    totalAmount += rowTotal;
                    totalPayment += item.total_paid;
                    totalRemaining += item.total_remaining - item.total_paid;

                    const uniqueSuffix =
                        Date.now() + "-" + Math.floor(Math.random() * 1000);
                    const uniqueTotalId = `input-total-${uniqueSuffix}`;
                    const uniquePaymentId = `input-payment-${uniqueSuffix}`;
                    const uniqueRemainingId = `input-remaining-${uniqueSuffix}`;

                    let row = `
                    <tr data-id="${item.id}">
                        <td class="text-center">
                            <input type="checkbox" class="row-checkbox form-check-input" data-id="${item.id
                        }">
                        </td>
                        <td class="text-center">
                            <input type="hidden" name="type" value="${item.type ?? "salesinvoice"
                        }">
                            <button class="btn btn-danger btn-sm btn-delete-account-receivable-detail" data-id="${item.id
                        }">✖</button>
                        </td>
                        <td><input type="text" name="invoice_number" value="${item.sales_invoice_number
                        }" class="form-control" readonly></td>
                        <td><input type="date" name="invoice_date" value="${item.sales_invoice_date
                        }" class="form-control" readonly></td>
                        <td>
                            <input type="hidden" name="total_detail" value="${item.total_remaining
                        }" class="form-control" id="${uniqueTotalId}" readonly>
                            <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueTotalId}" ${item.type != "salesreturn" ? "readonly" : ""}>
                        </td>
                        <td>
                            <input type="hidden" name="payment" value="${item.total_paid
                        }" class="form-control" id="${uniquePaymentId}">
                            <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniquePaymentId}" 
                            ${item.type != "salesinvoice" ? (item.type != "salesreturn" ? "readonly" : "") : ""}>
                        </td>
                        <td>
                            <input type="hidden" name="debitid" value="${item.debit_note_ids
                        }">
                            <input type="hidden" name="debit" value="${item.total_debit
                        }">
                            <input type="hidden" name="remaining" value="${item.type === "salesinvoice"
                            ? item.total_remaining - item.total_paid
                            : 0
                        }" class="form-control" id="${uniqueRemainingId}" readonly>
                            <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueRemainingId}" readonly>
                        </td>
                    </tr>
                `;
                    tableBody.append(row);
                    existingInvoiceNumbers.add(item.sales_invoice_number); // Add to set after appending
                });

                // Update all total fields
                $("#total-amount").val(totalAmount);
                $("#total-payment").val(totalPayment);
                $("#total-remaining").val(totalRemaining);
                $("#total").val(totalRemaining);

                initAutoNumericInputs(tableBody);
                calculateTotal();
            }
        },
        error: function () {
            swal.fire({
                title: "Error",
                text: "Failed to load account receivable items.",
                icon: "error",
            });
        },
    });
}

function deleteAccountReceivableLoV(id, row) {
    $.ajax({
        url: `/accounting/account-receivable/lov/delete/${id}`,
        type: "POST",
        data: {
            _token: $('meta[name="csrf-token"]').attr("content"),
            type: window.profile ? "edit" : "create",
        },
        success: function (response) {
            if (response.status === true) {
                swal.fire({
                    title: "Deleted",
                    text: response.message || "Item deleted successfully.",
                    icon: "success",
                });
                row.remove();
                updateSelectedCount();
                calculateTotal();
            } else {
                swal.fire({
                    title: "Error",
                    text: response.message || "Failed to delete item.",
                    icon: "error",
                });
            }
        },
        error: function (xhr) {
            let errorMessage = "Failed to delete item.";
            if (xhr.responseJSON && xhr.responseJSON.message) {
                errorMessage = xhr.responseJSON.message;
            }
            swal.fire({
                title: "Error",
                text: errorMessage,
                icon: "error",
            });
        },
    });
}

$(function () {
    table = $("#table-account-receivable-detail").DataTable({
        columnDefs: [
            {
                targets: [0, -1],
                orderable: false,
            },
        ],
        order: [],
    });

    $.fn.dataTable.ext.errMode = 'console';

    $("#customer-id").on("change", function () {
        let customerId = $(this).val();
        loadAccountReceivableLoV(customerId);
    });

    if (profile && profile.customer_id) {
        loadAccountReceivableLoV(profile.customer_id);
    }

    // Get data from session.
    async function loadIfNeedReload() {
        const reload = await getSession("accountReceivable_lov_reloadLoV");
        if (reload == 1 || reload === "1") {
            const date = await getSession(
                "accountReceivable_create_currentDate"
            );
            $("#date").val(date);

            const customer = await getSession(
                "accountReceivable_create_currentCustomer"
            );
            loadAccountReceivableLoV(customer.id, customer.name);
        }
    }
    loadIfNeedReload();
});

$(function () {
    if (profile && profile.items) {
        let tableBody = $("#table-account-receivable-detail tbody");
        tableBody.empty();

        let totalAmount = 0;
        let totalPayment = 0;
        let totalRemaining = 0;

        console.log(items);
        items.forEach(function (item) {
            let rowTotal = item.total;
            totalAmount += rowTotal;
            totalPayment += item.total_payment;
            totalRemaining +=
                item.type === "salesinvoice"
                    ? item.total_remaining
                    : 0;

            let salesInvoice;
            let salesInvoiceDate;

            switch (item.type) {
                case "salesinvoice":
                    salesInvoice = item.sales_invoice.number;
                    salesInvoiceDate = item.sales_invoice.date;
                    break;
                case "debitnote":
                    salesInvoice =
                        item.debit_note.sales_invoice_number +
                        " (Debit " +
                        item.debit_note.number +
                        ")";
                    salesInvoiceDate = item.debit_note.date;
                    break;
                case "salesreturn":
                    if (item.sales_return_invoice_number) {
                        salesInvoice =
                            item.sales_return_invoice_number +
                            " (Return " +
                            item.sales_return.number +
                            ")";
                    } else {
                        salesInvoice = item.sales_return.number;
                    }
                    salesInvoiceDate = item.sales_return.date;
                    break;
                default:
                    break;
            }

            const originalDate = new Date(salesInvoiceDate);
            const formattedDate = originalDate.toISOString().split("T")[0];

            const uniqueSuffix =
                Date.now() + "-" + Math.floor(Math.random() * 1000);
            const uniqueTotalId = `input-total-${uniqueSuffix}`;
            const uniquePaymentId = `input-payment-${uniqueSuffix}`;
            const uniqueRemainingId = `input-remaining-${uniqueSuffix}`;

            let row = `
                <tr data-id="${item.id}">
                    <td class="text-center">
                        <input type="checkbox" class="row-checkbox form-check-input" data-id="${item.id
                }">
                    </td>
                    <td class="text-center">
                        <input type="hidden" name="type" value="${item.type ?? "salesinvoice"
                }">
                        <button class="btn btn-danger btn-sm btn-delete-account-receivable-detail" data-id="${item.id
                }">✖</button>
                    </td>
                    <td><input type="text" name="invoice_number" value="${salesInvoice}" class="form-control" readonly></td>
                    <td><input type="date" name="invoice_date" value="${formattedDate}" class="form-control" readonly></td>
                    <td>
                        <input type="hidden" name="total_detail" value="${item.total
                }" class="form-control" readonly id="${uniqueTotalId}">
                        <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueTotalId}" ${item.type != "salesreturn" ? "readonly" : ""}>
                    </td>
                    <td>
                        <input type="hidden" name="payment" class="form-control" value=${item.total_payment
                } id="${uniquePaymentId}">
                        <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniquePaymentId}"${item.type != "salesinvoice" ? (item.type != "salesreturn" ? "readonly" : "") : ""}>
                    </td>
                    <td>
                        <input type="hidden" name="debitid" value="${item.debit_note_ids
                }">
                        <input type="hidden" name="debit" value="${item.total_debit
                }">
                        <input type="hidden" name="remaining" value="${item.total_remaining
                }" class="form-control" readonly id="${uniqueRemainingId}">
                        <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueRemainingId}" readonly>
                    </td>
                </tr>
            `;
            tableBody.append(row);
        });

        // Update all total fields
        $("#total-amount").val(totalAmount);
        $("#total-payment").val(totalPayment);
        $("#total-remaining").val(totalRemaining);
        $("#total").val(totalRemaining);

        initAutoNumericInputs(tableBody);
    }

    if (!profile) {
        $("#customer").val("");
        $("#customer-id").val("");
    }
});

// Delete Row
$(document).on("click", ".btn-delete-account-receivable-detail", function () {
    // $(this).closest("tr").remove();
    updateSelectedCount();
    calculateTotal();
});

// Autocomplete configuration
$(function () {
    $("#customer").initializeAutocomplete(
        "/master-data/customer/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#customer-id").val(item.value);
            $("#customer-id").trigger("change");
        }
    );
});

// Change event listener
$(function () {
    $("#table-account-receivable-detail").on(
        "change keyup",
        ":input",
        function () {
            calculateTotal();
        }
    );

    // Add event listeners for mix type calculation
    $("#value-cash, #value-bank").on("input change", function () {
        const type = $("#type").val();
        if (type === "mix") {
            const valueCash = parseFloat($("#value-cash").val()) || 0;
            const valueBank = parseFloat($("#value-bank").val()) || 0;
            const totalPayment = parseFloat($("#total-payment").val()) || 0;
            const mixTotal = valueCash + valueBank;

            // Validate mix total matches payment total
            if (Math.abs(mixTotal - totalPayment) > 0.01 && totalPayment > 0) {
                $(this).addClass("is-invalid");
                $(this).siblings(".invalid-feedback").show();
            } else {
                $("#value-cash, #value-bank").removeClass("is-invalid");
                $(".invalid-feedback").hide();
            }
        }
    });

    // Select All checkbox functionality
    $(document).on("change", "#select-all", function (e) {
        e.stopPropagation();

        const isChecked = $(this).is(":checked");
        $(".row-checkbox").prop("checked", isChecked);
        updateSelectedCount();
    });

    // Prevent clicking on header cell from sorting when clicking select-all
    $(document).on("click", "th:first-child", function (e) {
        if (e.target.id === "select-all") {
            e.stopPropagation();
        }
    });

    $(document).on("change", ".row-checkbox", function () {
        const totalCheckboxes = $(".row-checkbox").length;
        const checkedCheckboxes = $(".row-checkbox:checked").length;

        if (checkedCheckboxes === totalCheckboxes && totalCheckboxes > 0) {
            $("#select-all").prop("checked", true);
        } else {
            $("#select-all").prop("checked", false);
        }

        updateSelectedCount();
    });

    $("#btn-delete-selected").on("click", function () {
        deleteSelectedItems();
    });
});

// Click event listener
$(function () {
    $("#btn-lov").on("click", async function () {
        const customerId = $("#customer-id").val();
        if (!customerId) {
            alert("Select a customer");
            return;
        }

        await saveSession("accountReceivable_create_currentCustomer", {
            id: customerId,
            name: $("#customer").val(),
        });
        await saveSession(
            "accountReceivable_create_currentDate",
            $("#date").val()
        );
        await saveSession(
            "accountReceivable_lov_prevPage",
            window.location.href
        );
        window.location.href = `/accounting/account-receivable/create/lov/${customerId}`;
    });

    $("#btn-cancel").on("click", async function () {
        await clearSession("accountReceivable_");
        window.location.href = `/accounting/account-receivable`;
    });

    $(document).on(
        "click",
        ".btn-delete-account-receivable-detail",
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
    $("#form-account-receivable").on("submit", function (e) {
        e.preventDefault();

        Swal.fire({
            title: "Please wait...",
            text: "Saving account receivable.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        const invoiceNumbers = [];
        let hasDuplicate = false;

        $("#table-account-receivable-detail tbody tr").each(function () {
            const invoiceNumber = $(this)
                .find('input[name="invoice_number"]')
                .val();
            if (invoiceNumber) {
                if (invoiceNumbers.includes(invoiceNumber)) {
                    hasDuplicate = true;
                    return false;
                }
                invoiceNumbers.push(invoiceNumber);
            }
        });

        if (hasDuplicate) {
            Swal.fire({
                icon: "error",
                title: "Duplicate Invoice",
                text: "There are duplicate invoice numbers in the details. Please check and remove duplicates.",
            });
            return;
        }

        const total = calculateTotal();
        saveAccountReceivable();
    });
});

$(document).on("click", ".btn-delete-account-receivable-detail", function () {
    const row = $(this).closest("tr");
    const id = $(this).data("id");

    swal.fire({
        title: "Are you sure?",
        text: "Do you want to delete this item?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "Cancel",
    }).then((result) => {
        if (result.isConfirmed) {
            deleteAccountReceivableLoV(id, row);
        }
    });
});


$(function () {
    $("#companySwitcher").on("change", async function () {
        await clearSession("accountReceivable_lov_reloadLoV");
        await clearSession("accountReceivable_create_currentDate");
        await clearSession("accountReceivable_create_currentCustomer");
        console.log("Company changed, session cleared.");
        window.location.reload();
    });
});