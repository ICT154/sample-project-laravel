$(function () {
    const params = new URLSearchParams(window.location.search);
    let companyId = $('meta[name="company-id"]').attr("content");


    const { dataTable, loader } = initDataTableWithLoader("#table-debit-note", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/accounting/debit-note/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.textfilter = $("#textfilter").val();
                data.customerfilter = $("#customerfilter").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
            },
            dataSrc: function (json) {
                $("#total-footer").text(json.summary.total);
                return json.data;
            },
        },
        columns: [
            {
                data: "DT_RowIndex",
                name: "DT_RowIndex",
                className: "text-center",
                orderable: false,
                searchable: false,
            },
            { data: "number", name: "number" },
            { data: "sales_invoice_number", name: "sales_invoice_number" },
            { data: "company_name", name: "company_name" },
            { data: "customer_name", name: "customer_name" },
            { data: "date", name: "date", className: "text-center" },
            { data: "total", name: "total", className: "text-right" },
            {
                data: "is_used",
                name: "is_used",
                className: "text-center",
                render: function (data) {
                    return data ? "Dipakai" : "Belum";
                },
            },
            {
                data: "voucher_number",
                name: "voucher_number",
                className: "text-center",
                render: function (data) {
                    return data ? data : "-";
                },
            },
        ],
    });

    $("#btn-search").on("click", function () {
        $("#table-debit-note").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#filter").val("");
        $("#textfilter").val("");
        $("#customerfilter").val("");
        $("#customername").val("");
        $("#date_from").val("");
        $("#date_to").val("");
        $("#table-debit-note").DataTable().ajax.reload();
    });
});

$(function () {
    $("#customername").initializeAutocomplete(
        "/master-data/customer/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#customerfilter").val(item.value);
            $("#customerfilter").trigger("change");
        }
    );

    $("#customername").on("input", function () {
        if ($(this).val().trim() === "") {
            $("#customerfilter").val("");
        }
    });
});
