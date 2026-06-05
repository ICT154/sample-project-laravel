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
function addNewRow(id = null, name = "", quantity = 0, itsid = null) {
    const newRow = table.row
        .add([
            `<button class="btn btn-danger btn-sm btn-delete-mutation-out-detail"><i class="fa fa-trash" aria-hidden="true"></i></button>`,
            `<input type="hidden" name="id" class="detail-id" value="${id || ""
            }">
            <input type="hidden" name="itsid" class="detail-itsid" value="${itsid || ""
            }">
             <input type="text" name="name" class="form-control detail-name" value="${name}"  placeholder="Enter item name (from autocomplete)">`,
            `<input type="number" name="quantity" class="form-control text-right detail-quantity" value="${quantity}">`,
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
        addNewRow(item.item_id, item.item_name, item.quantity, item.id);
    });
}

function saveMutationIn() {
    const mutationOut = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        date: $("#date").val(),
        note: $("#note").val(),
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

        mutationOut.details.push({
            name: row.find('input[name="name"]').val(),
            quantity: parseInt(row.find('input[name="quantity"]').val()) || 0,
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

    if (hasZeroQuantity) {
        Swal.fire({
            icon: "warning",
            title: "Oops...",
            text: "Please add items with at least quantity = 1.",
        });
        return;
    }

    $.ajax({
        url: $("#form-mutation-out").attr("action"),
        method: profile ? "PUT" : "POST",
        data: JSON.stringify(mutationOut),
        contentType: "application/json",
        success: function (response) {
            if (window.opener) {
                window.opener.location.reload();
            }

            window.close();
        },
        error: function (xhr) {
            console.error("Error saving mutation:", xhr.responseText);
        },
    });
}

// DataTables configuration
$(function () {
    table = $("#table-mutation-out-detail").DataTable({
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
    $("#table-mutation-out-detail").on("change", ":input", function () {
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

    $(document).on("click", ".btn-delete-mutation-out-detail", function () {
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
    $("#form-mutation-out").on("submit", function (e) {
        e.preventDefault();
        saveMutationIn();
    });
});
