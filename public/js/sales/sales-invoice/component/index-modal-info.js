function destroyDataTable(selector) {
    if ($.fn.DataTable.isDataTable(selector)) {
        $(selector).DataTable().clear().destroy(true);
        $(selector).empty();
    }
}

function fetchInvoiceItems(invoiceId) {
    const selector = "#invoice-item-table";

    if ($.fn.DataTable.isDataTable(selector)) {
        $(selector).DataTable().ajax.url(`/sales/sales-invoice/${invoiceId}/item/info`).load();
        return;
    }

    $(selector).DataTable({
        processing: true,
        serverSide: false,
        ajax: {
            url: `/sales/sales-invoice/${invoiceId}/item/info`,
            dataSrc: function (json) {
                $("#item-total-quantity-footer").text(
                    json.summary.totalQuantity
                );
                $("#item-total-price-footer").text(json.summary.totalPrice);
                $("#item-total-discount-footer").text(
                    json.summary.totalDiscount
                );
                $("#item-total-tax-footer").text(json.summary.totalTax);
                $("#item-total-total-footer").text(json.summary.total);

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
            { data: "pn" },
            { data: "pname" },
            { data: "qty", className: "text-right" },
            { data: "price", className: "text-right" },
            { data: "discount", className: "text-right" },
            { data: "tax", className: "text-right" },
            { data: "subtotal", className: "text-right" },
        ],
    });
}

function fetchReturns(invoiceId) {
    const selector = "#return-item-table";

    if ($.fn.DataTable.isDataTable(selector)) {
        $(selector).DataTable().ajax.url(`/sales/sales-invoice/${invoiceId}/return/info`).load();
        return;
    }

    $(selector).DataTable({
        processing: true,
        serverSide: false,
        ajax: {
            url: `/sales/sales-invoice/${invoiceId}/return/info`,
            dataSrc: function (json) {
                $("#return-total-quantity-footer").text(
                    json.summary.totalQuantity
                );
                $("#return-total-price-footer").text(json.summary.totalPrice);
                $("#return-total-total-footer").text(json.summary.total);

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
            { data: "num" },
            { data: "date" },
            { data: "pn" },
            { data: "pname" },
            { data: "qty", className: "text-right" },
            { data: "price", className: "text-right" },
            { data: "subtotal", className: "text-right" },
        ],
    });
}

function fetchPayments(invoiceId) {
    const selector = "#payment-table";

    if ($.fn.DataTable.isDataTable(selector)) {
        $(selector).DataTable().ajax.url(`/sales/sales-invoice/${invoiceId}/payment/info`).load();
        return;
    }

    $(selector).DataTable({
        processing: true,
        serverSide: false,
        ajax: {
            url: `/sales/sales-invoice/${invoiceId}/payment/info`,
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

function fetchDebits(invoiceId) {
    const selector = "#debit-table";

    if ($.fn.DataTable.isDataTable(selector)) {
        $(selector).DataTable().ajax.url(`/sales/sales-invoice/${invoiceId}/debit/info`).load();
        return;
    }

    $(selector).DataTable({
        processing: true,
        serverSide: false,
        ajax: {
            url: `/sales/sales-invoice/${invoiceId}/debit/info`,
            dataSrc: function (json) {
                $("#debit-total-footer").text(json.summary.total);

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
            { data: "number" },
            { data: "date" },
            { data: "note" },
            { data: "total", className: "text-right" },
        ],
    });
}

function fetchInvoice(invoiceId) {
    $.ajax({
        url: `/sales/sales-invoice/${invoiceId}/invoice/info`,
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
    fetchInvoiceItems(invoiceId);
    fetchReturns(invoiceId);
    fetchPayments(invoiceId);
    fetchDebits(invoiceId);
});
