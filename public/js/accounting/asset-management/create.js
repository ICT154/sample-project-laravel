let table;

function calculateTotal() {
    let total = parseFloat($("#price").val()) || 0;
    $("#total").val(total);
    return total;
}

function saveAsset() {
    const asset = {
        _token: $('meta[name="csrf-token"]').attr("content"),
        id: $("#id").val(),
        name: $("#name").val(),
        dateofpurchase: $("#dateofpurchase").val(),
        price: parseFloat($("#price").val()) || 0,
        depreciation_duration: parseInt($("#depreciationduration").val()) || 0,
        debitaccount: $("#debit-account-id").val(),
        creditaccount: $("#credit-account-id").val(),
        note: $("#note").val() || "",
    };

    $.ajax({
        url: $("#form-asset-management").attr("action"),
        method: profile ? "PUT" : "POST",
        data: asset,
        success: function (response) {
            window.location.href = "/accounting/asset-management";
        },
        error: function (xhr) {
            console.error("Error saving asset:", xhr.responseText);
        },
    });
}

$(function () {
    // Autocomplete for debit account
    $("#debitaccount").initializeAutocomplete(
        "/master-data/chart-of-account/autocomplete",
        2,
        function (item) {
            $("#debitaccount").val(item.label);
            $("#debit-account-id").val(item.value);
        }
    );

    // Autocomplete for credit account
    $("#creditaccount").initializeAutocomplete(
        "/master-data/chart-of-account/autocomplete",
        2,
        function (item) {
            $("#creditaccount").val(item.label);
            $("#credit-account-id").val(item.value);
        }
    );

    // Cancel button handler
    $("#btn-cancel").on("click", function () {
        window.location.href = "/accounting/asset-management";
    });

    // Submit event handler
    $("#form-asset-management").on("submit", function (e) {
        e.preventDefault();

        Swal.fire({
            title: 'Please wait...',
            text: 'Saving asset.',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        saveAsset();
    });
});
