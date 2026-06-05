function checkDataAndPrint(
    dateStart,
    dateEnd,
    supplierId,
    companyId,
    printUrl
) {
    Swal.fire({
        title: "Loading...",
        text: "Please wait",
        allowOutsideClick: false,
        didOpen: () => {
            Swal.showLoading();
        },
    });

    $.get(
        `/accounting/supplier-state-of-account/check/${dateStart}/${dateEnd}/${supplierId}/${companyId}`,
        function (response) {
            Swal.close();

            if (response.empty) {
                // pastikan PHP return JSON { empty: true/false }
                Swal.fire({
                    icon: "warning",
                    title: "Oops...",
                    text: "Tidak ada data untuk periode ini.",
                });
            } else {
                window.open(printUrl, "_blank");
            }
        }
    );
}

function getStartDate(monthYear) {
    const [month, year] = monthYear.split("-");
    return `${year}-${month}-01`;
}

function getEndDate(monthYear) {
    const [month, year] = monthYear.split("-");
    const lastDay = new Date(year, month, 0).getDate();
    return `${year}-${month}-${String(lastDay).padStart(2, "0")}`;
}

$(function () {
    let today = new Date();
    let currentMonth = String(today.getMonth() + 1).padStart(2, "0");
    let currentYear = today.getFullYear();

    // Set default values
    $("#filtermonthstart").val(currentMonth);
    $("#filteryearstart").val(currentYear);
    $("#filtermonthend").val(currentMonth);
    $("#filteryearend").val(currentYear);

    $("#btn-print").on("click", function () {
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");

        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before printing.",
            });
            return;
        }

        let monthStart = $("#filtermonthstart").val();
        let yearStart = $("#filteryearstart").val();
        let monthEnd = $("#filtermonthend").val();
        let yearEnd = $("#filteryearend").val();
        let filter = $("#supplier-id").val();

        if (filter == "") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a supplier first before printing.",
            });
            return;
        }

        if (!monthStart || !yearStart || !monthEnd || !yearEnd) {
            alert("Please select both month and year.");
            return;
        }

        // Format as "m-Y"
        let dateStart = getStartDate(monthStart + "-" + yearStart);
        let dateEnd = getEndDate(monthEnd + "-" + yearEnd);

        checkDataAndPrint(
            dateStart,
            dateEnd,
            filter,
            companyId,
            `/accounting/supplier-state-of-account/print/${dateStart}/${dateEnd}/${filter}/${companyId}`
        );
    });

    $("#btn-print-half").on("click", function () {
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");

        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before printing.",
            });
            return;
        }

        let monthStart = $("#filtermonthstart").val();
        let yearStart = $("#filteryearstart").val();
        let monthEnd = $("#filtermonthend").val();
        let yearEnd = $("#filteryearend").val();
        let filter = $("#supplier-id").val();

        if (filter == "") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a supplier first before printing.",
            });
            return;
        }

        if (!monthStart || !yearStart || !monthEnd || !yearEnd) {
            alert("Please select both month and year.");
            return;
        }

        // Format as "m-Y"
        let dateStart = getStartDate(monthStart + "-" + yearStart);
        let dateEnd = getEndDate(monthEnd + "-" + yearEnd);

        checkDataAndPrint(
            dateStart,
            dateEnd,
            filter,
            companyId,
            `/accounting/supplier-state-of-account/print-half/${dateStart}/${dateEnd}/${filter}/${companyId}`
        );
    });

    $("#textfilter").initializeAutocomplete(
        "/master-data/supplier/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#supplier-id").val(item.value);
            $("#supplier-id").trigger("change");
        }
    );

    $("#btn-export").on("click", function () {
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");

        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before printing.",
            });
            return;
        }

        let monthStart = $("#filtermonthstart").val();
        let yearStart = $("#filteryearstart").val();
        let monthEnd = $("#filtermonthend").val();
        let yearEnd = $("#filteryearend").val();
        let filter = $("#supplier-id").val();

        if (filter == "") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a supplier first before printing.",
            });
            return;
        }

        if (!monthStart || !yearStart || !monthEnd || !yearEnd) {
            alert("Please select both month and year.");
            return;
        }

        // Format as "m-Y"
        let dateStart = getStartDate(monthStart + "-" + yearStart);
        let dateEnd = getEndDate(monthEnd + "-" + yearEnd);

        window.open(
            "/accounting/supplier-state-of-account/excel/" +
                dateStart +
                "/" +
                dateEnd +
                "/" +
                filter +
                "/" +
                companyId,
            "_blank"
        );
    });
});
