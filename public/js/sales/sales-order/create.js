let table;

/**
 * Add a new row to detail table.
 *
 * @param {*} name Item name (optional, filled for update)
 * @param {*} price Item price (optional, filled for update)
 * @param {*} quantity Item quantity (optional, filled for update)
 * @param {*} discount Item discount (optional, filled for update)
 * @param {*} total Total (optional, filled for update)
 */
function addNewRow(
    id = null,
    name = "",
    price = 0,
    quantity = 0,
    discount = 0,
    total = 0,
    itsid = null
) {
    const newRow = table.row
        .add([
            `<button class="btn btn-danger btn-sm btn-delete-sales-order-detail"><i class="fa fa-trash" aria-hidden="true"></i></button>`,
            `<input type="hidden" name="id" class="detail-id" value="${id || ""
            }">
            <input type="hidden" name="itsid" class="detail-itsid" value="${itsid || ""
            }">
             <input type="text" name="name" class="form-control detail-name" value="${name}" placeholder="Enter item name (from autocomplete)">`,
            `<input type="number" name="price" class="form-control text-right detail-price" value="${price}">`,
            `<input type="number" name="quantity" class="form-control text-right detail-quantity" value="${quantity}">`,
            `<input type="number" name="discount" class="form-control text-right detail-discount" value="${discount}">`,
            `<input type="number" name="total" class="form-control text-right detail-total" value="${total}" readonly>`,
        ])
        .draw()
        .node();

    $(newRow)
        .find(".detail-name")
        .initializeAutocomplete(
            "/master-data/item/autocomplete",
            2,
            function (item) {
                $(this).val(item.label);
                $(this)
                    .closest("tr")
                    .find('input[name="price"]')
                    .val(item.price || 0);
                $(this).closest("tr").find('input[name="id"]').val(item.value);
            }
        );

    // applyInputMasking();
}

/**
 * Populate table rows if profile exists.
 */
function loadExistingRows(profile) {
    if (!profile || !profile.items) return;

    profile.items.forEach((item) => {
        addNewRow(
            item.item_id,
            item.item_name,
            item.item_price,
            item.quantity,
            item.discount,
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
    let total = 0;
    let totalDiscount = 0;

    table.rows().every(function () {
        const row = $(this.node());

        const price = row.find('input[name="price"]').val();
        const quantity = row.find('input[name="quantity"]').val();
        const discount = row.find('input[name="discount"]').val();
        row.find('input[name="total"]').val(price * quantity - discount);

        total += price * quantity;
        totalDiscount += row.find('input[name="discount"]').val() * 1;
    });

    $("#subtotal").val(total - totalDiscount);
    $("#discount").val(totalDiscount);

    const tax = ($("#taxpercentage").val() / 100) * (total - totalDiscount);
    const grandTotal = total - totalDiscount + tax;

    $("#tax").val(tax);
    $("#grandtotal").val(grandTotal);

    return total;
}

function saveSalesOrder() {
    if ($("#customer-id").val() == "") {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please select a customer from the autocomplete.",
        });
        return;
    }

    const salesOrder = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        customerid: $("#customer-id").val(),
        customer: $("#customer").val(),
        date: $("#date").val(),
        note: $("#note").val(),
        subtotal: $("#subtotal").val(),
        discount: $("#discount").val(),
        tax: $("#tax").val(),
        grandtotal: $("#grandtotal").val(),
        taxpercentage: $("#taxpercentage").val(),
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
    let hasZeroQuantity = false;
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

        if (row.find('input[name="quantity"]').val() == 0) {
            hasZeroQuantity = true;
            return false;
        }

        salesOrder.details.push({
            name: row.find('input[name="name"]').val(),
            price: parseFloat(row.find('input[name="price"]').val()) || 0,
            quantity: parseInt(row.find('input[name="quantity"]').val()) || 0,
            discount: parseFloat(row.find('input[name="discount"]').val()) || 0,
            total: parseFloat(row.find('input[name="total"]').val()) || 0,
            id: row.find('input[name="id"]').val() || null,
            itsid: row.find('input[name="itsid"]').val() || null,
            tax: 0,
            tax_percentage: 0,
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

    if (hasZeroQuantity) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please add items with at least quantity = 1.",
        });
        return;
    }

    $.ajax({
        url: $("#form-sales-order").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(salesOrder),
        contentType: "application/json",
        success: function (response) {
            if (window.opener) {
                window.opener.location.reload();
            }

            window.close();
        },
        error: function (xhr) {
            console.error("Error saving Sales Order:", xhr.responseText);
        },
    });
}

// DataTables configuration
$(function () {
    table = $("#table-sales-order-detail").DataTable({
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
    $("#customer").initializeAutocomplete(
        "/master-data/customer/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#customer-id").val(item.value);
        }
    );
});

// Change event listener
$(function () {
    $("#table-sales-order-detail").on("change", ":input", function () {
        calculateTotal();
    });
});

// Click event listener
$(function () {
    $("#btn-add-row").on("click", function () {
        addNewRow();
    });

    $("#btn-cancel").on("click", function () {
        window.close();
    });

    $(document).on("click", ".btn-delete-sales-order-detail", function () {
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
    $("#form-sales-order").on("submit", function (e) {
        e.preventDefault();

        const total = calculateTotal();
        saveSalesOrder();
    });
});
