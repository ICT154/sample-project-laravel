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
    let grandTotal = 0;
    const currency = parseFloat($("#currency").val()) || 1;

    $("#table-purchase-payment-detail tbody tr").each(function () {
        const itemType = $(this).find("input[name='type']").val();
        const totalInput = $(this).find("input[name='total']");

        if (itemType === 'rounding') {
            const roundingValue = parseFloat(totalInput.val()) || 0;
            grandTotal += roundingValue;
        } else {
            const original = $(this)
                .find("input[name='total_original']")
                .val();
            const value = original || 0;
            const newValue = value * currency;
            totalInput.val(newValue);
            grandTotal += newValue;
        }
    });

    $("#total").val(grandTotal);
    return grandTotal;
}

// Helper to update row numbers
function updateRowNumbers() {
    $("#table-purchase-payment-detail tbody tr").each(function (index) {
        $(this)
            .find(".row-number")
            .text(index + 1);
    });
}

function refreshTabel() {
    let supplierId = $("#supplier-id").val();

    $.ajax({
        url: "/purchase/purchase-payment/lov/get/" + supplierId,
        type: "GET",
        success: function (response) {
            let tableBody = $("#table-purchase-payment-detail tbody");
            tableBody.empty();

            let totalAmount = 0;

            response.data.forEach(function (item, index) {
                let rowTotal = item.total;
                totalAmount += rowTotal;

                const uniqueSuffix =
                    Date.now() + "-" + Math.floor(Math.random() * 1000);
                const uniqueId = `input-total-${uniqueSuffix}`;

                let row = `
                    <tr data-id="${item.id}">
                        <td class="text-center">
                            <input type="checkbox" class="select-row">
                        </td>
                        <td class="text-center drag-handle" style="cursor: move;">
                            <i class="fa fa-arrows-v"></i>
                        </td>
                        <td class="text-center">
                            <button class="btn btn-danger btn-sm btn-delete-purchase-payment-detail" data-id="${item.id}">✖</button>
                            <input type="hidden" name="itsid" value="${item.purchase_invoice_id}">
                            <input type="hidden" name="type" value="${item.type}" class="item-type">
                        </td>
                        <td class="text-center row-number">${index + 1}</td>
                        <td><input type="text" name="number" value="${item.number}" class="form-control"></td>
                        <td><input type="date" name="date" value="${item.date}" class="form-control"></td>
                        <td>
                            <input type="hidden" name="total_original" value="${rowTotal}">
                            <input type="hidden" name="total" value="${rowTotal}" class="form-control" id="${uniqueId}">
                            <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueId}" readonly>
                        </td>
                    </tr>
                `;
                tableBody.append(row);
            });

            $("#total").val(totalAmount);
            initAutoNumericInputs(tableBody);
            updateRowNumbers();
        },
        error: function () {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Failed to load purchase return data.",
            });
        },
    });
}

function savePurchasePayment() {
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

    if ($("#supplier-id").val() == "") {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please select a supplier from the autocomplete.",
        });
        return;
    }

    const purchasePayment = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        supplierid: $("#supplier-id").val(),
        supplier: $("#supplier").val(),
        currency: $("#currency").val(),

        date: $("#date").val(),
        note: $("#note").val(),
        total: $("#total").val(),
        details: [],
    };

    let grandTotal = 0;
    const invoiceItemIds = new Set();
    let hasDuplicate = false;

    if ($("#table-purchase-payment-detail tbody").length === 0) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please add at least one row before submitting.",
        });
        return;
    }

    $("#table-purchase-payment-detail tbody tr").each(function () {
        const row = $(this);
        const itemType = row.find('input[name="type"]').val();
        let purchaseInvoiceItemId = row.find('input[name="itsid"]').val() || null;

        if (itemType === 'rounding') {
            const selectedInvoiceId = row.find('select[name="itsid"]').val() || '0';
            purchaseInvoiceItemId = selectedInvoiceId === '0' ? null : selectedInvoiceId;
        }

        if (itemType !== 'rounding' && invoiceItemIds.has(purchaseInvoiceItemId)) {
            hasDuplicate = true;
            return false;
        }
        invoiceItemIds.add(purchaseInvoiceItemId);

        const item = {
            id: row.data("id") || null,
            purchaseInvoiceItemId: purchaseInvoiceItemId,
            type: itemType,
            number: (row.find('input[name="number"]').val() || '').trim(),
            date: (row.find('input[name="date"]').val() || new Date().toISOString().split('T')[0]).trim(),
            total: parseFloat(row.find('input[name="total"]').val()) || 0,
        };

        purchasePayment.details.push(item);
        grandTotal += item.total;
    });

    if (purchasePayment.details.length === 0) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "No items in the purchase payment. Please add items before saving.",
        });
        return;
    }

    if (hasDuplicate) {
        Swal.fire({
            icon: "error",
            title: "Duplicate Item",
            text: "There are duplicate invoice items. Please remove one of them.",
        });
        return;
    }

    purchasePayment.total = grandTotal;

    $.ajax({
        url: $("#form-purchase-payment").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(purchasePayment),
        contentType: "application/json",
        success: function (response) {
            (async () => {
                await clearSession("purchasePayment_");
                await Swal.fire({
                    icon: "success",
                    title: "Success",
                    text: "Purchase Payment Saved Successfully!",
                });
                window.location.href = "/purchase/purchase-payment";
            })();
        },
        error: function (xhr) {
            console.error("Error saving Purchase Payment:", xhr.responseText);
            let errorMessage =
                "An error occurred while saving purchase payment.";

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

function loadPurchasePaymentLoV(supplierId, supplierName = "") {
    if (!supplierId) return;
    if (profile) return;

    // Load supplier based on session.
    if (supplierName != "") {
        $("#supplier-id").val(supplierId);
        $("#supplier").val(supplierName);
    }

    $.ajax({
        url: "/purchase/purchase-payment/lov/get/" + supplierId,
        type: "GET",
        success: function (response) {
            let tableBody = $("#table-purchase-payment-detail tbody");
            tableBody.empty();

            let totalAmount = 0;

            response.data.forEach(function (item, index) {
                let rowTotal = item.total;
                totalAmount += rowTotal;

                const uniqueSuffix =
                    Date.now() + "-" + Math.floor(Math.random() * 1000);
                const uniqueId = `input-total-${uniqueSuffix}`;

                let row = `
                    <tr data-id="${item.id}">
                        <td class="text-center">
                            <input type="checkbox" class="select-row" value="${item.purchase_invoice_id}" id="select-row">
                        </td>
                        <td class="text-center drag-handle" style="cursor: move;">
                            <i class="fa fa-arrows-v"></i>
                        </td>
                        <td class="text-center">
                            <button class="btn btn-danger btn-sm btn-delete-purchase-payment-detail" data-id="${item.id}">✖</button>
                            <input type="hidden" name="itsid" value="${item.purchase_invoice_id}">
                            <input type="hidden" name="type" value="${item.type}" class="item-type">
                        </td>
                        <td class="text-center row-number">${index + 1}</td>
                        <td>
                            <input type="text" name="number" value="${item.number}" class="form-control" readonly>
                        </td>
                        <td>
                            <input type="date" name="date" value="${item.date}" class="form-control" readonly>
                        </td>
                        <td>
                            <input type="hidden" name="total_original" value="${item.total}">
                            <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueId}" readonly>
                            <input type="hidden" name="total" value="${item.total}" class="form-control" readonly id="${uniqueId}">
                        </td>
                    </tr>
                `;
                tableBody.append(row);
            });

            $("#total").val(totalAmount);
            initAutoNumericInputs(tableBody);

            initializeSortable();
            updateRowNumbers();
        },
        error: function () {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Failed to load purchase payment data.",
            });
        },
    });
}

function deletePurchasePaymentLoV(id, row) {
    $.ajax({
        url: `/purchase/purchase-payment/lov/delete/${id}`,
        type: "POST",
        data: {
            _token: $('meta[name="csrf-token"]').attr("content"),
        },
        success: function (response) {
            row.remove();
            calculateTotal();
            initializeSortable();
            updateRowNumbers();
        },
        error: function () {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Failed to delete item.",
            });
        },
    });
}

$(function () {
    // table = $("#table-purchase-payment-detail").DataTable();

    $("#supplier-id").on("change", function () {
        let supplierId = $(this).val();
        loadPurchasePaymentLoV(supplierId);
    });

    if (profile && profile.supplier_id) {
        loadPurchasePaymentLoV(profile.supplier_id);
    }

    $("#btn-calculate-currency").on("click", function () {
        const value = parseFloat($("#currency").val());
        if (Number.isNaN(value)) {
            $("#currency").val(1);
        }

        // Update all invoice total.
        calculateTotal();
    });
});

$(function () {
    if (profile && profile.items) {
        let tableBody = $("#table-purchase-payment-detail tbody");
        tableBody.empty();

        let totalAmount = 0;
        profile.items.forEach(function (item, index) {
            let rowTotal = item.total;
            totalAmount += rowTotal;

            const uniqueSuffix =
                Date.now() + "-" + Math.floor(Math.random() * 1000);
            const uniqueId = `input-total-${uniqueSuffix}`;

            let row = '';

            if (item.type === 'rounding') {
                let invoiceOptions = '<option value="0" ' + (item.purchase_invoice_id == 0 ? 'selected' : '') + '>--- General ---</option>';
                profile.items.forEach(function (otherItem) {
                    if (otherItem.type !== 'rounding') {
                        invoiceOptions += '<option value="' + otherItem.purchase_invoice_id + '" ' + (item.purchase_invoice_id == otherItem.purchase_invoice_id ? 'selected' : '') + '>' + otherItem.purchase_invoice_number + '</option>';
                    }
                });

                row = `
                    <tr data-id="${item.id}" data-sort-order="${item.sort_order || 0}" class="rounding-row">
                        <td class="text-center">
                            <input type="checkbox" class="select-row" id="select-row">
                        </td>
                        <td class="text-center drag-handle" style="cursor: move;">
                            <i class="fa fa-arrows-v"></i>
                        </td>
                        <td class="text-center">
                            <button class="btn btn-danger btn-sm btn-delete-purchase-payment-detail">✖</button>
                            <input type="hidden" name="type" value="${item.type}" class="item-type">
                        </td>
                        <td class="text-center row-number">${index + 1}</td>
                        <td>
                        <select name="itsid" class="form-control rounding-invoice-select d-none">
                                ${invoiceOptions}
                        </select>
                        <input type="text" name="number" value="${item.purchase_invoice_number}" class="form-control" readonly>
                        </td>
                        <td>
                        <input type="date" name="date" value="${item.date}" class="form-control"></td>
                        <td>
                            <input type="text" name="total" value="${rowTotal}" class="form-control text-right rounding-total-input" id="${uniqueId}">
                        </td>
                    </tr>
                `;
            } else {
                // Regular invoice items
                row = `
                    <tr data-id="${item.id}" data-sort-order="${item.sort_order || 0}">
                        <td class="text-center">
                            <input type="checkbox" class="select-row" value="${item.purchase_invoice_id}" id="select-row">
                        </td>
                        <td class="text-center drag-handle" style="cursor: move;">
                            <i class="fa fa-arrows-v"></i>
                        </td>
                        <td class="text-center">
                            <input type="hidden" name="itsid" value="${item.purchase_invoice_id}" class="form-control">
                            <button class="btn btn-danger btn-sm btn-delete-purchase-payment-detail">✖</button>
                            <input type="hidden" name="type" value="${item.type}" class="item-type">
                        </td>
                        <td class="text-center row-number">${index + 1}</td>
                        <td><input type="text" name="number" value="${item.purchase_invoice_number}" class="form-control"></td>
                        <td><input type="date" name="date" value="${item.date}" class="form-control"></td>
                        <td>
                            <input type="hidden" name="total_original" value="${rowTotal}">
                            <input type="hidden" name="total" value="${rowTotal}" id="${uniqueId}" class="form-control">
                            <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueId}" readonly>
                        </td>
                    </tr>
                `;
            }

            tableBody.append(row);
        });

        $("#total").val(totalAmount);
        initAutoNumericInputs(tableBody.find(".rounding-total-input"));

        initializeSortable();
        updateRowNumbers();
    }

    if (!profile) {
        $("#supplier").val("");
        $("#supplier-id").val("");
    }

    // Get data from session.
    async function loadIfNeedReload() {
        const reload = await getSession("purchasePayment_lov_reloadLoV");
        if (reload == 1 || reload === "1") {
            const date = await getSession("purchasePayment_create_currentDate");
            $("#date").val(date);

            const supplier = await getSession(
                "purchasePayment_create_currentSupplier",
            );
            loadPurchasePaymentLoV(supplier.id, supplier.name);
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
    $("#table-purchase-payment-detail").on("keyup", ":input", function () {
        calculateTotal();
    });

    $("#table-purchase-payment-detail").on("change", ".rounding-total-input", function () {
        calculateTotal();
    });
});

// Click event listener
$(function () {
    $("#btn-lov").on("click", async function () {
        const supplierId = $("#supplier-id").val();
        if (!supplierId) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Select a supplier.",
            });
            return;
        }

        await saveSession("purchasePayment_create_currentSupplier", {
            id: supplierId,
            name: $("#supplier").val(),
        });
        await saveSession(
            "purchasePayment_create_currentDate",
            $("#date").val(),
        );
        await saveSession("purchasePayment_lov_prevPage", window.location.href);

        window.location.href = `/purchase/purchase-payment/create/lov/${supplierId}`;
    });

    $("#btn-cancel").on("click", async function () {
        await clearSession("purchasePayment_");
        window.location.href = "/purchase/purchase-payment";
    });
});

// Submit event listener
$(function () {
    $("#form-purchase-payment").on("submit", function (e) {
        e.preventDefault();

        Swal.fire({
            title: "Please wait...",
            text: "Saving purchase payment.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        savePurchasePayment();
    });
});

$(document).on("click", ".btn-delete-purchase-payment-detail", function () {
    if (profile) {
        const row = $(this).closest("tr");
        row.remove();
        calculateTotal();
        initializeSortable();
        updateRowNumbers();
    } else {
        const row = $(this).closest("tr");
        const id = $(this).data("id");

        Swal.fire({
            title: "Are you sure?",
            text: "The item will be deleted from your LoV cart.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
        }).then((result) => {
            if (!result.isConfirmed) {
                return;
            }

            const itemType = row.find('input[name="type"]').val();
            if (itemType === 'rounding') {
                row.remove();
                calculateTotal();
                initializeSortable();
                updateRowNumbers();
                return;
            }

            deletePurchasePaymentLoV(id, row);
        });
    }
});

$(document).on("change", "#select-all-rows", function () {
    const isChecked = $(this).is(":checked");
    $("#table-purchase-payment-detail tbody .select-row").prop(
        "checked",
        isChecked,
    );
});

$(document).on("change", ".select-row", function () {
    const allRows = $("#table-purchase-payment-detail tbody .select-row");
    const allChecked = allRows.length === allRows.filter(":checked").length;
    $("#select-all-rows").prop("checked", allChecked);
});

$(document).ready(function () {
    initializeSortable();
    updateRowNumbers();
});

function initializeSortable() {
    if ($("#table-purchase-payment-detail tbody").length) {
        $("#table-purchase-payment-detail tbody").sortable({
            handle: ".drag-handle",
            helper: function (e, ui) {
                ui.children().each(function () {
                    $(this).width($(this).width());
                });
                return ui;
            },
            update: function (event, ui) {
                updateSortOrder();
                updateRowNumbers();
            },
            placeholder: "ui-state-highlight",
            start: function (e, ui) {
                ui.placeholder.height(ui.item.height());
                ui.placeholder.html(
                    '<td colspan="7" style="height: ' +
                    ui.item.height() +
                    'px; background-color: #f0f0f0; border: 2px dashed #ccc;"></td>',
                );
            },
        });
    }
}

function updateSortOrder() {
    const itemOrders = [];

    $("#table-purchase-payment-detail tbody tr").each(function (index) {
        const itemId = $(this).data("id");
        if (itemId) {
            itemOrders.push({
                id: itemId,
                sort_order: index + 1,
            });
        }
    });

    if (profile && profile.id && itemOrders.length > 0) {
        $.ajax({
            url: "/purchase/purchase-payment/update-sort-order",
            method: "POST",
            data: {
                _token: $('meta[name="csrf-token"]').attr("content"),
                item_orders: itemOrders,
            },
            success: function (response) {
                if (response.success) {
                    console.log("Sort order updated successfully");
                }
            },
            error: function (xhr, status, error) {
                console.error("Failed to update sort order:", error);

                Swal.fire({
                    icon: "error",
                    title: "Error",
                    text: "Failed to update sort order",
                });
            },
        });
    }
}

$(document).on("click", "#btn-delete-selected", function () {
    const selectedRows = $(
        "#table-purchase-payment-detail tbody .select-row:checked",
    );

    if (selectedRows.length === 0) {
        Swal.fire({
            icon: "warning",
            title: "No Selection",
            text: "Please select at least one row to delete.",
        });
        return;
    }

    Swal.fire({
        title: "Are you sure?",
        text: `You are about to delete ${selectedRows.length} selected row(s).`,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "Yes, delete them!",
    }).then((result) => {
        if (!result.isConfirmed) {
            return;
        }

        selectedRows.each(function () {
            const row = $(this).closest("tr");
            const id = row.data("id");

            if (profile) {
                row.remove();
                calculateTotal();
            } else {
                const itemType = row.find('input[name="type"]').val();
                if (itemType === 'rounding') {
                    row.remove();
                    calculateTotal();
                    initializeSortable();
                    updateRowNumbers();
                    return;
                }

                deletePurchasePaymentLoV(id, row);
            }
        });
    });
});

$(document).on("click", "#btn-add-rounding", function () {
    const uniqueSuffix = Date.now() + "-" + Math.floor(Math.random() * 1000);
    const uniqueId = `input-total-${uniqueSuffix}`;

    let tableBody = $("#table-purchase-payment-detail tbody");
    let rowCount = tableBody.find("tr").length;

    let invoiceOptions = '<option value="0">--- General Rounding ---</option>';
    tableBody.find("tr").each(function () {
        const itemType = $(this).find("input[name='type']").val();
        if (itemType !== 'rounding') {
            const invoiceId = $(this).find("input[name='itsid']").val();
            const invoiceNumber = $(this).find("input[name='number']").val();
            if (invoiceId && invoiceNumber) {
                invoiceOptions += `<option value="${invoiceId}">${invoiceNumber}</option>`;
            }
        }
    });

    let row = `
        <tr data-id="rounding-${uniqueSuffix}" class="rounding-row">
            <td class="text-center">
                <input type="checkbox" class="select-row" id="select-row">
            </td>
            <td class="text-center drag-handle" style="cursor: move;">
                <i class="fa fa-arrows-v"></i>
            </td>
            <td class="text-center">
                <button class="btn btn-danger btn-sm btn-delete-purchase-payment-detail">✖</button>
                <input type="hidden" name="type" value="rounding" class="item-type">
            </td>
            <td class="text-center row-number">${rowCount + 1}</td>
            <td>
                <select name="itsid" class="form-control rounding-invoice-select d-none">
                    ${invoiceOptions}
                </select>
                <input type="text" name="number" value="Rounding Adjustment" class="form-control" readonly>
            </td>
            <td>
            <input type="date" name="date" value="${new Date().toISOString().split('T')[0]}" class="form-control">
            </td>
            <td>
                <input type="text" name="total" value="0" class="form-control text-right rounding-total-input" id="${uniqueId}" placeholder="0.00">
            </td>
        </tr>
    `;
    tableBody.append(row);
    initAutoNumericInputs(tableBody.find("tr:last").find(".rounding-total-input"));
    initializeSortable();
    updateRowNumbers();
});
