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
let currentSort = {
    column: null,
    direction: 'asc'
};

/**
 * Calculate subtotal, discount, tax and total.
 * Set all input values.
 */
function calculateTotal() {
    let total = 0;
    let grandTotal = 0;

    $("#table-billing-detail tbody tr").each(function () {
        const row = $(this);

        // Get values from input fields
        const totalRaw = row.find('input[name="total_original"]').val();
        const total = parseFloat(totalRaw) || 0;
        row.find('input[name="total_original"]').val(total);
        grandTotal += total;
    });

    $("#total").val(grandTotal);
    return total;
}

function refreshTabel() {
    let customerId = $("#customer-id").val();

    $.ajax({
        url: "/sales/billing/lov/get/" + customerId,
        type: "GET",
        success: function (response) {
            let tableBody = $("#table-billing-detail tbody");
            tableBody.empty();

            let totalAmount = 0;

            response.data.forEach(function (item) {
                let rowTotal = item.total;
                totalAmount += rowTotal;

                const uniqueSuffix =
                    Date.now() + "-" + Math.floor(Math.random() * 1000);
                const uniqueId = `input-total-${uniqueSuffix}`;

                let row = `
                   <tr data-id="${item.id}">
                        <td class="text-center">
                            <button class="btn btn-danger btn-sm btn-delete-billing-detail" data-id="${item.id}">✖</button>
                            <input type="hidden" name="itsid" value="${item.sales_invoice_id}">
                        </td>
                        <td>
                            <input type="text" name="number" value="${item.number}" class="form-control" readonly>
                        </td>
                        <td>
                            <input type="date" name="date" value="${item.date}" class="form-control" readonly>
                        </td>
                        <td>
                            <input type="hidden" name="total_original" value="${item.total}">
                            <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueId}" readonly>
                            <input type="hidden" name="total" value="${item.total}" id="${uniqueId}" class="form-control text-right" readonly>
                        </td>
                        <td>
                            <textarea name="note" id="note" class="form-control"></textarea>
                        </td>
                    </tr>
                `;
                tableBody.append(row);
            });

            // 🧠 Inisialisasi AutoNumeric setelah DOM updated
            initAutoNumericInputs(tableBody);

            // Update total akhir (kalau perlu format)
            $("#total").val(totalAmount);
        },
        error: function () {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Failed to load sales return data.",
            });
        },
    });
}

function saveBilling() {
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

    const billing = {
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

    if ($("#table-billing-detail tbody").length === 0) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please add at least one row before submitting.",
        });
        return;
    }

    $("#table-billing-detail tbody tr").each(function () {
        const row = $(this);

        const item = {
            id: row.data("id") || null,
            salesInvoiceId: row.find('input[name="itsid"]').val() || null,
            number: row.find('input[name="number"]').val().trim(),
            total: parseFloat(row.find('input[name="total"]').val()) || 0,
            note: row.find('textarea[name="note"]').val(),
        };

        billing.details.push(item);
    });

    if (billing.details.length === 0) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "No items in the sales return. Please add items before saving.",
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

    billing.total = grandTotal;

    $.ajax({
        url: $("#form-billing").attr("action"),
        method: "POST",
        data: JSON.stringify(billing),
        contentType: "application/json",
        success: function (response) {
            (async () => {
                await clearSession("billing_");
                await Swal.fire({
                    icon: "success",
                    title: "Success",
                    text: "Billing Saved Successfully!",
                });
                window.location.href = "/sales/billing";
            })();
        },
        error: function (xhr) {
            console.error("Error saving Billing:", xhr.responseText);
            let errorMessage = "An error occurred while saving billing.";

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

function loadBillingLoV(customerId, customerName = "") {
    if (!customerId) return;
    if (profile) return;

    // Load customer based on session.
    if (customerName != "") {
        $("#customer-id").val(customerId);
        $("#customer").val(customerName);
    }

    $.ajax({
        url: "/sales/billing/lov/get/" + customerId,
        type: "GET",
        success: function (response) {
            let tableBody = $("#table-billing-detail tbody");
            tableBody.empty();

            let totalAmount = 0;

            response.data.forEach(function (item) {
                let rowTotal = item.total;
                totalAmount += rowTotal;

                const uniqueId =
                    "input-total-" +
                    Date.now() +
                    "-" +
                    Math.floor(Math.random() * 1000);

                let row = `
                    <tr data-id="${item.id}">
                        <td class="text-center">
                            <button class="btn btn-danger btn-sm btn-delete-billing-detail" data-id="${item.id}">✖</button>
                            <input type="hidden" name="id" value="${item.id}">
                            <input type="hidden" name="itsid" value="${item.sales_invoice_id}">
                        </td>
                        <td>
                            <input type="text" name="number" value="${item.number}" class="form-control" readonly>
                        </td>
                        <td>
                            <input type="date" name="date" value="${item.date}" class="form-control" readonly>
                        </td>
                        <td>
                            <input type="hidden" name="total_original" value="${item.total}">
                            <input type="text" class="form-control text-right formatted-input" data-hidden="#input-total-${uniqueId}" readonly>
                            <input type="hidden" name="total" value="${item.total}" id="input-total-${uniqueId}" class="form-control text-right" readonly>
                        </td>
                        <td>
                            <textarea name="note" id="note" class="form-control"></textarea>
                        </td>
                    </tr>
                `;
                tableBody.append(row);
            });

            $("#total").val(totalAmount);
            initAutoNumericInputs(tableBody);
        },
        error: function () {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Failed to load billing data.",
            });
        },
    });
}

function deleteBillingLoV(id, row) {
    $.ajax({
        url: `/sales/billing/lov/delete/${id}`,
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
    // table = $("#table-billing-detail").DataTable();

    $("#customer-id").on("change", function () {
        let customerId = $(this).val();
        loadBillingLoV(customerId);
    });

    if (profile && profile.customer_id) {
        loadBillingLoV(profile.customer_id);
    }

    $("#currency").on("input", function () {
        const value = parseFloat($(this).val());
        if (Number.isNaN(value)) {
            $(this).val(1);
        }

        // Update all invoice total.
        calculateTotal();
    });
});

$(function () {
    if (profile && profile.items) {
        let tableBody = $("#table-billing-detail tbody");
        tableBody.empty();

        let totalAmount = 0;
        profile.items.forEach(function (item) {
            let rowTotal = item.total;
            totalAmount += rowTotal;

            const isoDate = item.sales_invoice?.date;
            const formattedDate = isoDate ? isoDate.split("T")[0] : "";

            const uniqueSuffix =
                Date.now() + "-" + Math.floor(Math.random() * 1000);
            const uniqueId = `input-total-${uniqueSuffix}`;

            let row = `
                <tr data-id="${item.id}">
                    <td class="text-center">
                        <button class="btn btn-danger btn-sm btn-delete-billing-detail">✖</button>
                        <input type="hidden" name="id" value="${item.id}">
                        <input type="hidden" name="itsid" value="${item.sales_invoice_id
                }">
                    </td>
                    <td><input type="text" name="number" value="${item.sales_invoice_number
                }" class="form-control" readonly></td>
                    <td><input type="date" name="date" value="${formattedDate}" class="form-control" readonly></td>
                    <td>
                        <input type="hidden" name="total" value="${rowTotal}" id="${uniqueId}" class="form-control text-right" readonly>
                        <input type="text" class="form-control text-right formatted-input" data-hidden="#${uniqueId}" readonly>
                    </td>
                    <td><textarea name="note" class="form-control">${item.note ?? ""
                }</textarea></td>
                </tr>
            `;
            tableBody.append(row);
        });

        initAutoNumericInputs(tableBody);
        $("#total").val(totalAmount);
    }

    if (!profile) {
        $("#customer").val("");
        $("#customer-id").val("");
    }

    // Get data from session.
    async function loadIfNeedReload() {
        const reload = await getSession("billing_lov_reloadLoV");
        if (reload == 1 || reload === "1") {
            const customer = await getSession("billing_create_currentCustomer");
            loadBillingLoV(customer.id, customer.name);
        }
    }
    loadIfNeedReload();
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
    $("#table-billing-detail").on("keyup", 'input[name="total"]', function () {
        calculateTotal();
    });
});

// Click event listener
$(function () {
    $("#btn-lov").on("click", async function () {
        const customerId = $("#customer-id").val();
        if (!customerId) {
            Swal.fire({
                icon: "error",
                title: "Error",
                text: "Select a customer.",
            });
            return;
        }

        await saveSession("billing_create_currentCustomer", {
            id: customerId,
            name: $("#customer").val(),
        });
        await saveSession("billing_lov_prevPage", window.location.href);

        window.location.href = `/sales/billing/create/lov/${customerId}`;
    });

    $("#btn-cancel").on("click", async function () {
        await clearSession("billing_");
        window.location.href = "/sales/billing";
    });
});

// Submit event listener
$(function () {
    $("#form-billing").on("submit", function (e) {
        e.preventDefault();

        Swal.fire({
            title: 'Please wait...',
            text: 'Saving billing',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        saveBilling();
    });
});

$(document).on("click", ".btn-delete-billing-detail", function () {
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
            if (!result.isConfirmed) {
                return;
            }

            deleteBillingLoV(id, row);
        });
    }
});

$(function () {
    $(".sort-header").on("click", function () {
        const column = $(this).data("column");
        const tableBody = $("#table-billing-detail tbody");
        const rows = tableBody.find("tr").get();

        // Toggle direction
        if (currentSort.column === column) {
            currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
        } else {
            currentSort.column = column;
            currentSort.direction = 'asc';
        }

        // Update Icons
        $(".sort-header i").removeClass("active fa-sort-asc fa-sort-desc").addClass("fa-sort");
        const icon = $(this).find("i");
        icon.addClass("active").removeClass("fa-sort");
        icon.addClass(currentSort.direction === 'asc' ? "fa-sort-asc" : "fa-sort-desc");

        rows.sort(function (a, b) {
            let valA, valB;

            if (column === 'number') {
                valA = $(a).find('input[name="number"]').val().toLowerCase();
                valB = $(b).find('input[name="number"]').val().toLowerCase();
            } else if (column === 'date') {
                valA = $(a).find('input[name="date"]').val();
                valB = $(b).find('input[name="date"]').val();
            } else if (column === 'total') {
                valA = parseFloat($(a).find('input[name="total"]').val()) || 0;
                valB = parseFloat($(b).find('input[name="total"]').val()) || 0;
            } else if (column === 'note') {
                valA = $(a).find('textarea[name="note"]').val().toLowerCase();
                valB = $(b).find('textarea[name="note"]').val().toLowerCase();
            }

            if (valA < valB) return currentSort.direction === 'asc' ? -1 : 1;
            if (valA > valB) return currentSort.direction === 'asc' ? 1 : -1;
            return 0;
        });

        $.each(rows, function (index, row) {
            tableBody.append(row);
        });
    });
});

$(function () {
    $("#companySwitcher").on("change", async function () {
        await clearSession("billing_create_currentCustomer");
        await clearSession("billing_lov_reloadLoV");
        console.log("Company changed, session cleared.");
        window.location.reload();
    });
});
