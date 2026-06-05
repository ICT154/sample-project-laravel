function destroyDataTable(selector) {
    if ($.fn.DataTable.isDataTable(selector)) {
        $(selector).DataTable().destroy();
    }
}


function fetchPayments(invoiceId) {
    const selector = "#payment-table";
    destroyDataTable(selector);

    $(selector).DataTable({
        processing: true,
        serverSide: false,
        ajax: {
            url: `/sales/sales-return/${invoiceId}/payment/info`,
            dataSrc: function (json) {
                $("#payment-total-footer").text(json.summary.totalSubtotal);
                $("#payment-total-payment-footer").text(
                    json.summary.totalPayment
                );

                return json.data;
            },
        },
        columns: [
            {
                data: "DT_RowIndex",
                name: "DT_RowIndex",
                orderable: false,
                searchable: false,
            },
            { data: "voucher" },
            { data: "date" },
            { data: "acc" },
            { data: "status" },
            { data: "ar_num" },
            { data: "total", className: "text-right" },
            { data: "payment", className: "text-right" },
        ],
    });
}

function fetchInvoice(invoiceId) {
    $.ajax({
        url: `/sales/sales-return/${invoiceId}/invoice/info`,
        type: "GET",
        dataType: "json",
        success: function (data) {
            $("#info-invoice-number").val(data.number);
            $("#info-invoice-date").val(data.date);
            $("#info-invoice-customer").val(data.customer);
            $("#info-invoice-duedate").val(data.due_date);
            $("#info-invoice-note").val(data.note);
        },
        error: function () {
            toastr.error("Failed to load invoice info.");
        },
    });
}

$(document).on("click", ".btn-modal-info", function () {
    const invoiceId = $(this).data("id");
    const invoiceRefId = $(this).data("refid");

    $("#modal-info").modal("show");

    fetchInvoice(invoiceId);
    fetchPayments(invoiceId);
});
