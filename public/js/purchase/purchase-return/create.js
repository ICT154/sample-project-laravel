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
    let total = 0;

    $("#table-purchase-return-detail tbody tr").each(function () {
        const row = $(this);

        // Get values from input fields
        const priceRaw = row.find('input[name="price"]').val();
        const quantity = row.find('input[name="quantity"]').val();
        const price = parseFloat(priceRaw) || 0;
        row.find('input[name="total"]').val(price * quantity);
        total += price * quantity;
    });

    $("#total").val(total);
    return total;
}

function refreshTabel() {
    let supplierId = $("#supplier-id").val();

    $.ajax({
        url: "/purchase/purchase-return/lov/get/" + supplierId,
        type: "GET",
        success: function (response) {
            let tableBody = $("#table-purchase-return-detail tbody");
            tableBody.empty();

            let totalAmount = 0;

            response.data.forEach(function (item) {
                let rowTotal = item.total;
                totalAmount += rowTotal;

                let row = `
                    <tr data-id="${item.id}">
                        <td class="text-center">
                            <button class="btn btn-danger btn-sm btn-delete-purchase-return-detail" data-id="${item.id}">✖</button>
                            <input type="hidden" name="itsid" value="${item.id}">
                        </td>
                        <td><input type="text" name="name" value="${item.item_name}" class="form-control"></td>
                        <td><input type="number" name="price" value="${item.item_price}" class="form-control"></td>
                        <td><input type="number" name="quantity" value="${item.quantity}" class="form-control"></td>
                        <td><input type="number" name="total" value="${rowTotal}" class="form-control"></td>
                    </tr>
                `;
                tableBody.append(row);
            });

            $("#total").val(totalAmount);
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

function savePurchaseReturn() {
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

    const purchaseReturn = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        supplierid: $("#supplier-id").val(),
        supplier: $("#supplier").val(),
        date: $("#date").val(),
        note: $("#note").val(),
        total: 0,
        details: [],
    };

    let grandTotal = 0;
    const invoiceItemIds = new Set();
    let hasDuplicate = false;

    if ($("#table-purchase-return-detail tbody").length === 0) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please add at least one row before submitting.",
        });
        return;
    }

    $("#table-purchase-return-detail tbody tr").each(function () {
        const row = $(this);
        const purchaseInvoiceItemId =
            row.find('input[name="purchaseInvoiceItemId"]').val() || null;

        // Cek duplikat
        if (invoiceItemIds.has(purchaseInvoiceItemId)) {
            hasDuplicate = true;
            return false;
        }
        invoiceItemIds.add(purchaseInvoiceItemId);

        const item = {
            id: row.data("id") || null,
            purchaseInvoiceItemId: purchaseInvoiceItemId,
            purchaseInvoiceId:
                row.find('input[name="purchaseInvoiceId"]').val() || null,
            name: row.find('input[name="name"]').val().trim(),
            price: parseFloat(row.find('input[name="price"]').val()) || 0,
            quantity: parseInt(row.find('input[name="quantity"]').val()) || 0,
            total: parseFloat(row.find('input[name="total"]').val()) || 0,
        };

        if (item.name && item.quantity > 0) {
            purchaseReturn.details.push(item);
            grandTotal += item.total;
        }
    });

    if (purchaseReturn.details.length === 0) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "No items in the purchase return. Please add items before saving.",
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

    purchaseReturn.total = grandTotal;

    $.ajax({
        url: $("#form-purchase-return").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(purchaseReturn),
        contentType: "application/json",
        success: function (response) {
            if (window.opener) {
                window.opener.location.reload();
            }
            window.close();
        },
        error: function (xhr) {
            console.error("Error saving Purchase Return:", xhr.responseText);
        },
    });
}

function loadPurchaseReturnLoV(supplierId) {
    if (!supplierId) return;
    if (profile) return;

    $.ajax({
        url: "/purchase/purchase-return/lov/get/" + supplierId,
        type: "GET",
        success: function (response) {
            let tableBody = $("#table-purchase-return-detail tbody");
            tableBody.empty();

            let totalAmount = 0;

            response.data.forEach(function (item) {
                let rowTotal = item.total;
                totalAmount += rowTotal;

                let row = `
                    <tr data-id="${item.id}">
                        <td class="text-center">
                            <button class="btn btn-danger btn-sm btn-delete-purchase-return-detail" data-id="${item.id}">✖</button>
                            <input type="hidden" name="itsid" value="${item.id}">
                            <input type="hidden" name="purchaseInvoiceItemId" value="${item.purchase_invoice_item_id}">
                            <input type="hidden" name="purchaseInvoiceId" value="${item.purchase_invoice_id}">
                        </td>
                        <td><input type="text" name="name" value="${item.item_name}" class="form-control"></td>
                        <td><input type="number" name="price" value="${item.item_price}" class="form-control"></td>
                        <td><input type="number" name="quantity" value="${item.quantity}" class="form-control"></td>
                        <td><input type="number" name="total" value="${rowTotal}" class="form-control"></td>
                    </tr>
                `;
                tableBody.append(row);
            });

            $("#total").val(totalAmount);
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

function deletePurchaseReturnLoV(id, row) {
    $.ajax({
        url: `/purchase/purchase-return/lov/delete/${id}`,
        type: "POST",
        data: {
            _token: $('meta[name="csrf-token"]').attr("content"),
        },
        success: function (response) {
            row.remove();
            calculateTotal();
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
    table = $("#table-purchase-return-detail").DataTable();
    $.fn.dataTable.ext.errMode = 'console';

    $("#supplier-id").on("change", function () {
        let supplierId = $(this).val();
        loadPurchaseReturnLoV(supplierId);
    });

    if (profile && profile.supplier_id) {
        loadPurchaseReturnLoV(profile.supplier_id);
    }
});

$(function () {
    if (profile && profile.items) {
        let tableBody = $("#table-purchase-return-detail tbody");
        tableBody.empty();

        let totalAmount = 0;
        profile.items.forEach(function (item) {
            let rowTotal = item.total;
            totalAmount += rowTotal;

            let row = `
                <tr data-id="${item.id}">
                    <td class="text-center">
                        <button class="btn btn-danger btn-sm btn-delete-purchase-return-detail">✖</button>
                    </td>
                    <td><input type="text" name="name" value="${item.item_name}" class="form-control"></td>
                    <td><input type="number" name="price" value="${item.item_price}" class="form-control"></td>
                    <td><input type="number" name="quantity" value="${item.quantity}" class="form-control"></td>
                    <td><input type="number" name="total" value="${rowTotal}" class="form-control"></td>
                </tr>
            `;
            tableBody.append(row);
        });

        $("#total").val(totalAmount);
    }

    if (!profile) {
        $("#supplier").val("");
        $("#supplier-id").val("");
    }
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
        }
    );
});

// Change event listener
$(function () {
    $("#table-purchase-return-detail").on("keyup", ":input", function () {
        calculateTotal();
    });
});

// Click event listener
$(function () {
    $("#btn-lov").on("click", function () {
        const supplierId = $("#supplier-id").val();
        if (!supplierId) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Select a supplier.",
            });
            return;
        }

        window.open(`/purchase/purchase-return/create/lov/${supplierId}`);
    });

    $("#btn-cancel").on("click", function () {
        window.close();
    });
});

// Submit event listener
$(function () {
    $("#form-purchase-return").on("submit", function (e) {
        e.preventDefault();

        Swal.fire({
            title: 'Please wait...',
            text: 'Saving purchase return.',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        savePurchaseReturn();
    });
});

$(document).on("click", ".btn-delete-purchase-return-detail", function () {
    if (profile) {
        const row = $(this).closest("tr");
        row.remove();
        calculateTotal();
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
            console.log(result.isConfirmed);
            if (!result.isConfirmed) {
                return;
            }

            deletePurchaseReturnLoV(id, row);
        });
    }
});
