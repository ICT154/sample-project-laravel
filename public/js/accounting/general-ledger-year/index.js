$(function () {
    let today = new Date();
    let currentMonth = String(today.getMonth() + 1).padStart(2, "0");
    let currentYear = today.getFullYear();

    // Autocomplete
    $("#accountfrom").initializeAutocomplete(
        "/master-data/chart-of-account/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#accountfrom_id").val(item.id);
        }
    );
    $("#accountto").initializeAutocomplete(
        "/master-data/chart-of-account/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#accountto_id").val(item.id);
        }
    );

    $("#accountfrom, #accountto").on("input", function () {
        if ($(this).val().trim() === "") {
            $(this).attr("id") === "accountfrom"
                ? $("#accountfrom_id").val("")
                : $("#accountto_id").val("");
        }
    });

    $("#filtermonth_from, #filtermonth_to").val(currentMonth);
    $("#filteryear_from, #filteryear_to").val(currentYear);

    function getFilterValues() {
        return {
            fromDate:
                $("#filtermonth_from").val() +
                "-" +
                $("#filteryear_from").val(),
            toDate:
                $("#filtermonth_to").val() + "-" + $("#filteryear_to").val(),
            accountFrom: $("#accountfrom_id").val() || "0",
            accountTo: $("#accountto_id").val() || "0",
        };
    }

    $("#btn-print").on("click", function () {
        const companyId = $('meta[name="company-id"]').attr("content");

        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before saving.",
            });
            return;
        }

        const { fromDate, toDate, accountFrom, accountTo } = getFilterValues();

        if (!fromDate || !toDate) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select both from and to dates.",
            });
            return;
        }

        const url = `/accounting/general-ledger-year/print/${fromDate}/${toDate}/${accountFrom}/${accountTo}?company_id=${companyId}`;
        window.open(url, "_blank");
    });

    $("#btn-export").on("click", function () {
        const companyId = $('meta[name="company-id"]').attr("content");

        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before saving.",
            });
            return;
        }

        const { fromDate, toDate, accountFrom, accountTo } = getFilterValues();

        if (!fromDate || !toDate) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select both from and to dates.",
            });
            return;
        }

        const url = `/accounting/general-ledger-year/excel/${fromDate}/${toDate}/${accountFrom}/${accountTo}?company_id=${companyId}`;
        window.open(url, "_blank");
    });
});
