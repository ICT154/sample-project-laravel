$(document).ready(function () {
    let rowCount = $("#formRows tr").length;

    function createRow(
        form = "",
        debitId = "",
        creditId = "",
        debitLabel = "",
        creditLabel = ""
    ) {
        rowCount++;
        const row = $(`
            <tr>
                <td>${rowCount}</td>
                <td><input type="text" class="form-control form-name" value="${form}"></td>

                <td>
                    <input type="hidden" class="coa-id-debit" value="${debitId}">
                    <input type="text" class="form-control coa-input-debit" value="${debitLabel}" placeholder="Debit COA">
                </td>
                <td>
                    <input type="hidden" class="coa-id-credit" value="${creditId}">
                    <input type="text" class="form-control coa-input-credit" value="${creditLabel}" placeholder="Credit COA">
                </td>

                <td><button class="btn btn-danger remove-row">Remove</button></td>
            </tr>
        `);

        applyAutocomplete(row);
        $("#formRows").append(row);
    }

    function applyAutocomplete($row) {
        $row.find(".coa-input-debit").autocomplete({
            source: function (request, response) {
                $.get(
                    "/master-data/chart-of-account/autocomplete",
                    { search: request.term },
                    function (data) {
                        response(data);
                    }
                );
            },
            minLength: 2,
            select: function (event, ui) {
                $(this).closest("td").find(".coa-id-debit").val(ui.item.id);
                $(this).val(ui.item.label);
                return false;
            },
        });

        $row.find(".coa-input-credit").autocomplete({
            source: function (request, response) {
                $.get(
                    "/master-data/chart-of-account/autocomplete",
                    { search: request.term },
                    function (data) {
                        response(data);
                    }
                );
            },
            minLength: 2,
            select: function (event, ui) {
                $(this).closest("td").find(".coa-id-credit").val(ui.item.id);
                $(this).val(ui.item.label);
                return false;
            },
        });
    }

    $("#addRow").on("click", function () {
        createRow();
    });

    $("#formRows").on("click", ".remove-row", function () {
        $(this).closest("tr").remove();
        updateRowNumbers();
    });

    function updateRowNumbers() {
        rowCount = 0;
        $("#formRows tr").each(function (index) {
            rowCount = index + 1;
            $(this).find("td:first").text(rowCount);
        });
    }

    $("#saveRows").on("click", function () {
        const data = [];

        $("#formRows tr").each(function () {
            const id = $(this).find(".row-id").val() || null;
            const form = $(this).find(".form-name").val();
            const debitId = $(this).find(".coa-id-debit").val();
            const creditId = $(this).find(".coa-id-credit").val();

            data.push({
                id: id,
                name: form,
                debit: debitId,
                credit: creditId,
            });
        });

        $.ajax({
            url: saveAccountRoute,
            method: "POST",
            contentType: "application/json",
            headers: {
                "X-CSRF-TOKEN": csrfToken,
            },
            data: JSON.stringify({ rows: data }),
            success: function (res) {
                location.reload();
            },
            error: function (err) {
                console.error(err);
            },
        });
    });

    // Apply autocomplete to existing rows
    $("#formRows tr").each(function () {
        applyAutocomplete($(this));
    });
});
