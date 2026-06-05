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

    const rows = $("#table-account-payable-detail tbody tr");

    if (profile && rows.length === 0) {
        return;
    }

    rows.each(function () {
        const row = $(this);

        // Get values from input fields
        const rowTotal =
            parseFloat(row.find('input[name="total_detail"]').val()) || 0;
        const payment =
            parseFloat(row.find('input[name="payment"]').val()) || 0;
        const type = row.find('input[name="type"]').val() || "purchasepayment";

        // Validate payment
        if (type == "purchasepayment" && (payment < 0 || payment > rowTotal)) {
            Swal.fire({
                icon: "error",
                title: "Invalid Payment",
                text: "Payment cannot be negative or exceed the total amount.",
            });
            row.find('input[name="payment"]').val(0);
            row.find('input[name="remaining"]').val(rowTotal);
            return;
        }

        // Calculate remaining amount
        let remaining = 0;

        if (type == "purchasepayment") {
            // Calculate remaining amount
            remaining = rowTotal - payment;

            // Update remaining field
            row.find('input[name="remaining"]').val(remaining);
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
        formatCurrency(total_remaining),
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

function saveAccountPayable() {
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

    const AccountPayable = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        voucher_number: $("#voucher-number").val(),
        chart_of_account_id: $("#chart-of-account").val(),
        chart_of_account_id_cash: $("#chart-of-account-cash").val(),
        chart_of_account_id_bank: $("#chart-of-account-bank").val(),
        type: $("#type").val(),
        supplierid: $("#supplier-id").val(),
        supplier: $("#supplier").val(),
        date: $("#date").val(),
        due_date: $("#due-date").val(),
        note: $("#note").val(),
        total: parseFloat($("#total-amount").val()) || 0,
        total_payment: parseFloat($("#total-payment").val()) || 0,
        total_remaining: parseFloat($("#total-remaining").val()) || 0,
        value_cash: parseFloat($("#value-cash").val()) || 0,
        value_bank: parseFloat($("#value-bank").val()) || 0,
        details: [],
    };

    if (
        !AccountPayable.chart_of_account_id &&
        !AccountPayable.chart_of_account_id_cash
    ) {
        swal.fire({
            title: "Missing Chart of Account",
            text: "Please select a chart of account.",
            icon: "warning",
        });
        return;
    }

    // Validate mix type calculation
    if (AccountPayable.type === "mix") {
        const mixTotal = AccountPayable.value_cash + AccountPayable.value_bank;
        if (Math.abs(mixTotal - AccountPayable.total_payment) > 0.01) {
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

    $("#table-account-payable-detail tbody tr").each(function () {
        const row = $(this);

        const invoiceNumber = row
            .find('input[name="invoice_number"]')
            .val()
            .trim();
        if (invoiceNumber) {
            if (invoiceNumbers.includes(invoiceNumber)) {
                hasDuplicate = true;
                Swal.fire({
                    icon: "error",
                    title: "Duplicate Invoice Number",
                    text: `Invoice number "${invoiceNumber}" is already used. Please use a unique invoice number.`,
                });
                return;
            }
            invoiceNumbers.push(invoiceNumber);
        }

        let source = "regular";
        if (row.attr("data-source") === "lov") {
            source = "lov";
        }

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
            type: row.find('input[name="type"]').val() || "purchasepayment",
            source: source,
        };

        if (item.invoice_number && item.invoice_date && item.total > 0) {
            AccountPayable.details.push(item);
            grandTotal += item.total;
            grandPayment += item.payment;
        }
    });

    console.log(AccountPayable.details);

    if (AccountPayable.details.length === 0) {
        Swal.fire({
            icon: "warning",
            title: "No Details",
            text: "Please add at least one account payable detail.",
        });
        return;
    }

    if (hasDuplicate) {
        Swal.fire({
            icon: "error",
            title: "Duplicate Invoice Number",
            text: "Please ensure all invoice numbers are unique.",
        });
        return;
    }

    // Use calculated totals
    AccountPayable.total = grandTotal;
    AccountPayable.total_payment = grandPayment;
    AccountPayable.total_remaining = grandTotal - grandPayment;

    $.ajax({
        url: $("#form-account-payable").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(AccountPayable),
        contentType: "application/json",
        processData: false,
        success: function (response) {
            (async () => {
                if (response.status === true) {
                    await clearSession("accountPayable_");
                    await Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: "Account Payable Saved Successfully!",
                    });
                    window.location.href = "/accounting/account-payable";
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text:
                            response.message ||
                            "Failed to save account payable.",
                    });
                }
            })();
        },
        error: function (xhr) {
            let errorMessage =
                "An error occurred while saving account payable.";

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

function loadAccountPayableLoV(supplierId, supplierName = "") {
    if (!supplierId) {
        supplierId = $("#supplier-id").val();
    }
    // if (profile) return;

    // Load supplier based on session.
    if (supplierName != "") {
        $("#supplier-id").val(supplierId);
        $("#supplier").val(supplierName);
    }

    $.ajax({
        url: "/accounting/account-payable/lov/get/" + supplierId,
        type: "GET",
        success: function (response) {
            let tableBody = $("#table-account-payable-detail tbody");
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
                let rowTotal = item.total;
                totalAmount += rowTotal;
                totalPayment += item.total_paid;
                totalRemaining += item.total_remaining - item.total_paid;

                if (existingInvoiceNumbers.has(item.purchase_invoice_number)) {
                    swal.fire({
                        toast: true,
                        position: "top-end",
                        icon: "info",
                        title: `Purchase invoice number "${item.purchase_invoice_number}" was skipped because it is already in the table.`,
                        showConfirmButton: false,
                        timer: 2500,
                        timerProgressBar: true,
                    });
                    return;
                }

                let row = `
                    <tr data-id="${item.id}" data-source="lov">
                        <td class="text-center">
                            <input type="hidden" name="type" value="${
                                item.type ?? "purchasepayment"
                            }">
                            <button class="btn btn-danger btn-sm btn-delete-account-payable-detail" data-id="${
                                item.id
                            }">✖</button>
                        </td>
                        <td><input type="text" name="invoice_number" value="${
                            item.purchase_invoice_number
                        }" class="form-control" readonly></td>
                        <td><input type="date" name="invoice_date" value="${
                            item.purchase_invoice_date
                        }" class="form-control" readonly></td>
                        <td><input type="hidden"  id="total-detail-${
                            item.id
                        }"  name="total_detail" value="${
                            item.total_remaining
                        }" class="form-control" readonly><input type="text" class="form-control text-right formatted-input" data-hidden="#total-detail-${
                            item.id
                        }" readonly></td>
                        <td><input type="hidden"  id="total-paid-${
                            item.id
                        }"  name="payment"value="${
                            item.total_paid
                        }" class="form-control"><input type="text" class="form-control text-right formatted-input" data-hidden="#total-paid-${
                            item.id
                        }" ${item.type != "purchasepayment" ? "readonly" : ""}></td>
                        <td><input type="hidden" name="remaining" value="${
                            item.type === "purchasepayment"
                                ? item.total_remaining - item.total_paid
                                : 0
                        }" class="form-control" id="total-remaining-${
                            item.id
                        }"  readonly>
                            <input type="text" class="form-control text-right formatted-input" data-hidden="#total-remaining-${
                                item.id
                            }" readonly></td>
                    </tr>
                `;
                tableBody.append(row);
                existingInvoiceNumbers.add(item.purchase_invoice_number);
            });

            // Update all total fields
            $("#total-amount").val(totalAmount);
            $("#total-payment").val(totalPayment);
            $("#total-remaining").val(totalRemaining);
            $("#total").val(totalRemaining);

            initAutoNumericInputs();
            calculateTotal();
        },
        error: function () {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Failed to load account payable items.",
            });
        },
    });
}

function deleteAccountPayableLoV(id, row) {
    $.ajax({
        url: `/accounting/account-payable/lov/delete/${id}`,
        type: "POST",
        data: {
            _token: $('meta[name="csrf-token"]').attr("content"),
        },
        success: function (response) {
            if (response.status) {
                Swal.fire({
                    icon: "success",
                    title: "Item Deleted",
                    text: response.message,
                });
                row.remove();
                calculateTotal();
            } else {
                Swal.fire({
                    icon: "error",
                    title: "Delete Failed",
                    text: response.message,
                });
            }
        },
        error: function () {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Failed to delete item.",
            });
        },
    });
}

$(function () {
    // Initialize DataTable with specific column settings
    table = $("#table-account-payable-detail").DataTable({
        columnDefs: [
            {
                targets: [0, -1], // First column (checkbox) and last column (action)
                orderable: false,
            },
        ],
        order: [], // Disable initial sorting
    });

    $.fn.dataTable.ext.errMode = "console";

    $("#supplier-id").on("change", function () {
        let supplierId = $(this).val();
        loadAccountPayableLoV(supplierId);
    });

    if (profile && profile.supplier_id) {
        loadAccountPayableLoV(profile.supplier_id);
    }

    if (profile && profile.items) {
        let tableBody = $("#table-account-payable-detail tbody");
        tableBody.empty();

        let totalAmount = 0;
        let totalPayment = 0;
        let totalRemaining = 0;

        profile.items.forEach(function (item) {
            let rowTotal = item.total;
            totalAmount += rowTotal;
            totalPayment += item.total_payment;
            totalRemaining +=
                item.type === "purchasepayment"
                    ? item.purchase_payment.total_remaining
                    : 0;

            let purchase_payments;
            let purchase_payments_date;

            switch (item.type) {
                case "purchasepayment":
                    purchase_payments = item.purchase_payment.number;
                    purchase_payments_date = item.purchase_payment.date;
                    break;
                case "purchasereturn":
                    if (item.purchase_return_invoice_number) {
                        purchase_payments =
                            item.purchase_return_invoice_number +
                            " (Return " +
                            item.purchase_return.number +
                            ")";
                    } else {
                        purchase_payments = item.sales_return.number;
                    }
                    purchase_payments_date = item.purchase_return.date;
                    break;
                default:
                    break;
            }

            let row = `
                <tr data-id="${item.id}">
                    <td class="text-center">
                        <button class="btn btn-danger btn-sm btn-delete-account-payable-detail" data-id="${
                            item.id
                        }">✖</button>
                    </td>
                    <td><input type="text" name="invoice_number" value="${purchase_payments}" class="form-control" readonly></td>
                    <td><input type="date" name="invoice_date" value="${purchase_payments_date}" class="form-control" readonly></td>
                    <td><input type="hidden"  id="total-detail-${
                        item.id
                    }" name="total_detail" value="${
                        item.purchase_payment.total_remaining
                    }" class="form-control" readonly>  <input type="text" class="form-control text-right formatted-input" data-hidden="#total-detail-${
                        item.id
                    }" readonly></td>
                    <td><input type="hidden"   id="total-payment-${
                        item.id
                    }" name="payment" value="${
                        item.total_payment - 0
                    }" class="form-control"> <input type="text" class="form-control text-right formatted-input" data-hidden="#total-payment-${
                        item.id
                    }" readonly></td>
                    <td><input type="hidden"  id="total-remaining-${
                        item.id
                    }" name="remaining" value="${
                        item.purchase_payment.total_remaining -
                        item.total_payment -
                        0
                    }" class="form-control" readonly>   <input type="text" class="form-control text-right formatted-input" data-hidden="#total-remaining-${
                        item.id
                    }" readonly></td>
                </tr>
            `;
            tableBody.append(row);
        });

        // Update all total fields
        $("#total-amount").val(totalAmount);
        $("#total-payment").val(totalPayment);
        $("#total-remaining").val(totalRemaining);
        $("#total").val(totalRemaining);
    }

    if (!profile) {
        $("#supplier").val("");
        $("#supplier-id").val("");
    }

    // Get data from session.
    async function loadIfNeedReload() {
        const reload = await getSession("accountPayable_lov_reloadLoV");
        if (reload == 1 || reload === "1") {
            const date = await getSession("accountPayable_create_currentDate");
            $("#date").val(date.date);
            $("#due-date").val(date.dueDate);

            const supplier = await getSession(
                "accountPayable_create_currentSupplier",
            );
            loadAccountPayableLoV(supplier.id, supplier.name);
        }
    }
    loadIfNeedReload();
});

// Autocomplete configuration
$(function () {
    $("#supplier").initializeAutocomplete(
        "/master-data/supplier/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#supplier-id").val(item.value);
            $("#supplier-id").trigger("change");
        },
    );
});

// Change event listener
$(function () {
    $("#table-account-payable-detail").on(
        "change keyup",
        ":input",
        function () {
            calculateTotal();
        },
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
});

// Click event listener
$(function () {
    $("#btn-lov").on("click", async function () {
        const supplierId = $("#supplier-id").val();
        if (!supplierId) {
            Swal.fire({
                icon: "warning",
                title: "No Supplier Selected",
                text: "Please select a supplier before adding account payable items.",
            });
            return;
        }

        await saveSession("accountPayable_create_currentSupplier", {
            id: supplierId,
            name: $("#supplier").val(),
        });
        await saveSession("accountPayable_create_currentDate", {
            date: $("#date").val(),
            dueDate: $("#due-date").val(),
        });
        await saveSession("accountPayable_lov_prevPage", window.location.href);
        window.location.href = `/accounting/account-payable/create/lov/${supplierId}`;
    });

    $("#btn-cancel").on("click", async function () {
        await clearSession("accountPayable_");
        window.location.href = `/accounting/account-payable`;
    });

    $(document).on("click", ".btn-delete-account-payable-detail", function () {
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
    $("#form-account-payable").on("submit", function (e) {
        e.preventDefault();

        Swal.fire({
            title: "Please wait...",
            text: "Saving account payable.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        const invoiceNumbers = [];
        let hasDuplicate = false;

        $("#table-account-payable-detail tbody tr").each(function () {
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
        saveAccountPayable();
    });
});

$(document).on("click", ".btn-delete-account-payable-detail", function () {
    const row = $(this).closest("tr");
    const id = $(this).data("id");

    Swal.fire({
        title: "Delete Item",
        text: "Are you sure you want to delete this item?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete it!",
        cancelButtonText: "No, cancel!",
    }).then((result) => {
        if (result.isConfirmed) {
            deleteAccountPayableLoV(id, row);
        }
    });
    calculateTotal();
    return false;
});

function updateSelectedCount() {
    const checkedBoxes = $(".row-checkbox:checked").length;
    if (checkedBoxes > 0) {
        if ($("#btn-delete-selected").length === 0) {
            const deleteButton = `
                <button type="button" id="btn-delete-selected" class="btn btn-danger btn-sm ml-2">
                    <i class="fas fa-trash"></i> Delete Selected (${checkedBoxes})
                </button>
            `;
            $("#btn-add").after(deleteButton);
        } else {
            $("#btn-delete-selected").html(
                `<i class="fas fa-trash"></i> Delete Selected (${checkedBoxes})`,
            );
        }
        $("#btn-delete-selected").show();
    } else {
        $("#btn-delete-selected").hide();
    }
}

function deleteSelectedItems() {
    const selectedItems = $(".row-checkbox:checked");
    if (selectedItems.length === 0) {
        Swal.fire({
            title: "No Selection",
            text: "Please select items to delete.",
            icon: "warning",
            confirmButtonText: "OK",
        });
        return;
    }

    Swal.fire({
        title: "Delete Selected Items",
        text: `Are you sure you want to delete ${selectedItems.length} selected item(s)?`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete them!",
        cancelButtonText: "No, cancel!",
    }).then((result) => {
        if (result.isConfirmed) {
            const itemsToDelete = [];
            selectedItems.each(function () {
                const row = $(this).closest("tr");
                const id = $(this).data("id");
                itemsToDelete.push({ id, row });
            });

            itemsToDelete.forEach((item) => {
                if (item.id) {
                    deleteAccountPayableLoV(item.id, item.row);
                } else {
                    table.row(item.row).remove().draw();
                }
            });

            $("#select-all").prop("checked", false);
            updateSelectedCount();
            calculateTotal();

            Swal.fire({
                title: "Deleted!",
                text: "Selected items have been deleted.",
                icon: "success",
                timer: 1500,
                showConfirmButton: false,
            });
        }
    });
}

$(document).ready(function () {
    $(document).on("change", "#select-all", function (e) {
        e.stopPropagation();

        const isChecked = $(this).is(":checked");
        $(".row-checkbox").prop("checked", isChecked);
        updateSelectedCount();
    });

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

    // Delete selected button click
    $(document).on("click", "#btn-delete-selected", function () {
        deleteSelectedItems();
    });
});
