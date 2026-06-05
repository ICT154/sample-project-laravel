$(function () {
    $("#table-audit").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/control-panel/audit/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
                data.user = $("#userfilter").val();
                data.column = $("#columnfilter").val();
                data.model = $("#modelfilter").val();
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
            { data: "date", name: "date" },
            { data: "event", name: "event" },
            { data: "model", name: "model" },
            { data: "user", name: "user" },
            { data: "changes", name: "changes" },
        ],
    });

    $("#btn-search").on("click", function () {
        $("#table-audit").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#date_from").val("");
        $("#date_to").val("");
        $("#userfilter").val("");
        $("#columnfilter").val("");
        $("#modelfilter").val("");
        $("#table-audit").DataTable().ajax.reload();
    });

    $("#status").on("change", function () {
        $("#table-audit").DataTable().ajax.reload();
    });
});
