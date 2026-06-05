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

    $("#table-sales-return-detail tbody tr").each(function () {
        const row = $(this);

        // Get values from input fields
        const priceRaw = row.find('input[name="price"]').val();
        const quantityRaw = row.find('input[name="quantity"]').val();

        const price = parseFloat(priceRaw) || 0;
        const quantity = parseInt(quantityRaw) || 0;

        row.find('input[name="total"]').val(price * quantity);
        total += price * quantity;
    });

    $("#total").val(total);
    return total;
}

function saveSalesReturn() {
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

    if ($("#customer-id").val() == "") {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please select a customer from the autocomplete.",
        });
        return;
    }

    const salesReturn = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        customerid: $("#customer-id").val(),
        customer: $("#customer").val(),
        date: $("#date").val(),
        note: $("#note").val(),
        total: 0,
        details: [],
    };

    let grandTotal = 0;
    const invoiceItemIds = new Set();
    let hasDuplicate = false;

    if ($("#table-sales-return-detail tbody tr").length === 0) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please add at least one row before submitting.",
        });
        return;
    }

    $("#table-sales-return-detail tbody tr").each(function () {
        const row = $(this);
        const salesInvoiceItemId =
            row.find('input[name="salesInvoiceItemId"]').val() || null;

        // Cek duplikat
        if (invoiceItemIds.has(salesInvoiceItemId)) {
            hasDuplicate = true;
            return false;
        }
        invoiceItemIds.add(salesInvoiceItemId);

        const item = {
            id: row.data("id") || null,
            salesInvoiceItemId: salesInvoiceItemId,
            salesInvoiceId:
                row.find('input[name="salesInvoiceId"]').val() || null,
            name: row.find('input[name="name"]').val().trim(),
            price: parseFloat(row.find('input[name="price"]').val()) || 0,
            quantity: parseInt(row.find('input[name="quantity"]').val()) || 0,
            total: parseFloat(row.find('input[name="total"]').val()) || 0,
        };

        if (item.name && item.quantity > 0) {
            salesReturn.details.push(item);
            grandTotal += item.total;
        }
    });

    if (hasDuplicate) {
        Swal.fire({
            icon: "error",
            title: "Duplicate Item",
            text: "There are duplicate invoice items. Please remove one of them.",
        });
        return;
    }

    salesReturn.total = grandTotal;

    $.ajax({
        url: $("#form-sales-return").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(salesReturn),
        contentType: "application/json",
        success: function (response) {
            if (window.opener) {
                window.opener.location.reload();
            }
            window.close();
        },
        error: function (xhr) {
            console.error("Error saving Sales Return:", xhr.responseText);
        },
    });
}

function loadSalesReturnLoV(customerId) {
    if (!customerId) return;
    if (profile) return;

    $.ajax({
        url: "/sales/sales-return/lov/get/" + customerId,
        type: "GET",
        success: function (response) {
            let tableBody = $("#table-sales-return-detail tbody");
            tableBody.empty();

            console.log(response.data);

            let totalAmount = 0;

            response.data.forEach(function (item) {
                let rowTotal = item.total;
                totalAmount += rowTotal;

                let row = `
                    <tr data-id="${item.id}">
                        <td class="text-center">
                            <button class="btn btn-danger btn-sm btn-delete-sales-return-detail" data-id="${item.id}">✖</button>
                            <input type="hidden" name="salesInvoiceItemId" value="${item.sales_invoice_item_id}">
                            <input type="hidden" name="salesInvoiceId" value="${item.sales_invoice_id}">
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
            alert("Failed to load sales return data.");
        },
    });
}

function deleteSalesReturnLoV(id, row) {
    $.ajax({
        url: `/sales/sales-return/lov/delete/${id}`,
        type: "POST",
        data: {
            _token: $('meta[name="csrf-token"]').attr("content"),
        },
        success: function (response) {
            row.remove();
            calculateTotal();
        },
        error: function () {
            alert("Failed to delete item.");
        },
    });
}

$(function () {
    table = $("#table-sales-return-detail").DataTable();
    $.fn.dataTable.ext.errMode = 'console';

    let params = new URL(document.location.toString()).searchParams;
    let customer = params.get("customer");

    if (customer) {
        loadSalesReturnLoV(customer);

        $.ajax({
            url: "/master-data/customer/detail",
            type: "POST",
            data: {
                id: customer,
                _token: $('meta[name="csrf-token"]').attr("content"),
            },
            success: function (response) {
                $("#customer-id").val(customer);
                $("#customer").val(response.name);
            },
            error: function (request, status, error) {
                console.error(request.responseText);
            },
        });
    }

    $("#customer-id").on("change", function () {
        let customerId = $(this).val();
        window.location.href =
            window.location.href.split("?")[0] + "?customer=" + customerId;
    });

    if (profile && profile.customer_id) {
        loadSalesReturnLoV(profile.customer_id);
    }
});

$(function () {
    if (profile && profile.items) {
        let tableBody = $("#table-sales-return-detail tbody");
        tableBody.empty();

        let totalAmount = 0;
        profile.items.forEach(function (item) {
            let rowTotal = item.total;
            totalAmount += rowTotal;

            let row = `
                <tr data-id="${item.id}">
                    <td class="text-center">
                        <button class="btn btn-danger btn-sm btn-delete-sales-return-detail">✖</button>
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
        $("#customer").val("");
        $("#customer-id").val("");
    }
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
    $("#table-sales-return-detail").on("change", ":input", function () {
        calculateTotal();
    });
});

// Click event listener
$(function () {
    $("#btn-lov").on("click", function () {
        const customerId = $("#customer-id").val();
        if (!customerId) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a customer.",
            });
            return;
        }

        window.open(`/sales/sales-return/create/lov/${customerId}`);
    });

    $("#btn-cancel").on("click", function () {
        window.close();
    });
});

// Submit event listener
$(function () {
    $("#form-sales-return").on("submit", function (e) {
        e.preventDefault();

        Swal.fire({
            title: 'Please wait...',
            text: 'Saving sales return data.',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        const total = calculateTotal();
        saveSalesReturn();
    });
});

$(document).on("click", ".btn-delete-sales-return-detail", function () {
    if (profile) {
        const row = $(this).closest("tr");
        row.remove();
        calculateTotal();
    } else {
        const row = $(this).closest("tr");
        const id = $(this).data("id");

        Swal.fire({
            title: "Are you sure?",
            text: "Do you really want to delete this item?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete it!",
            cancelButtonText: "Cancel",
        }).then((result) => {
            if (result.isConfirmed) {
                deleteSalesReturnLoV(id, row);
            }
        });
    }
});
