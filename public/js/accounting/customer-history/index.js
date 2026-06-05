$(function () {
    let today = new Date();
    let formatted = today.toISOString().split("T")[0];

    $("#date_from").val(formatted);
    $("#date_to").val(formatted);

    function checkDataAndPrint(
        dateStart,
        dateEnd,
        customerId,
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
            `/accounting/customer-history/check/${dateStart}/${dateEnd}/${customerId}/${companyId}`,
            function (response) {
                Swal.close();

                if (response.empty) {
                    Swal.fire({
                        icon: "warning",
                        title: "Oops...",
                        text: "No data found.",
                    });
                } else {
                    window.open(printUrl, "_blank");
                }
            }
        );
    }

    function getCommonParams() {
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");

        const filter = $("#customer-id").val();
        const dateStart = $("#date_from").val();
        const dateEnd = $("#date_to").val();

        return { companyId, filter, dateStart, dateEnd };
    }

    function validateInputs({ companyId, filter, dateStart, dateEnd }) {
        if (companyId === "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before printing.",
            });
            return false;
        }

        if (!filter) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a customer first before printing.",
            });
            return false;
        }

        if (!dateStart || !dateEnd) {
            alert("Please select both start and end dates.");
            return false;
        }

        return true;
    }

    $("#btn-print").on("click", function () {
        const { companyId, filter, dateStart, dateEnd } = getCommonParams();
        if (!validateInputs({ companyId, filter, dateStart, dateEnd })) return;

        if (!filter) {
            // print all
            checkDataAndPrint(
                dateStart,
                dateEnd,
                null,
                companyId,
                `/accounting/customer-history/print-all/${dateStart}/${dateEnd}/${companyId}`
            );
        } else {
            // print specific
            checkDataAndPrint(
                dateStart,
                dateEnd,
                filter,
                companyId,
                `/accounting/customer-history/print/${dateStart}/${dateEnd}/${filter}/${companyId}`
            );
        }
    });

    $("#btn-print-half").on("click", function () {
        const { companyId, filter, dateStart, dateEnd } = getCommonParams();
        if (!validateInputs({ companyId, filter, dateStart, dateEnd })) return;

        if (!filter) {
            // print all
            checkDataAndPrint(
                dateStart,
                dateEnd,
                null,
                companyId,
                `/accounting/customer-history/print-half-all/${dateStart}/${dateEnd}/${companyId}`
            );
        } else {
            // print specific
            checkDataAndPrint(
                dateStart,
                dateEnd,
                filter,
                companyId,
                `/accounting/customer-history/print-half/${dateStart}/${dateEnd}/${filter}/${companyId}`
            );
        }
    });

    $("#textfilter").initializeAutocomplete(
        "/master-data/customer/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#customer-id").val(item.value).trigger("change");
        }
    );
});
