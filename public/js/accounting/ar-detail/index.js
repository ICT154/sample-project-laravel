$(function () {
    let today = new Date();
    let currentMonth = String(today.getMonth() + 1).padStart(2, "0");
    let currentYear = today.getFullYear();

    $("#textfilter").initializeAutocomplete(
        "/master-data/customer/autocomplete",
        2,
        function (item) {
            $(this).val(item.label);
            $("#customer-id").val(item.id);
        }
    );

    $("#textfilter").on("input", function () {
        if ($(this).val().trim() === "") {
            $("#textfilterid").val("");
        }
    });

    // Set default values
    $("#filtermonth").val(currentMonth);
    $("#filteryear").val(currentYear);

    $("#btn-print").on("click", function () {
        // Get company id from localStorage
        const companyId = getCurrentCompanyId();

        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before printing.",
            });
            return;
        }

        let month = $("#filtermonth").val();
        let year = $("#filteryear").val();
        let filter = $("#customer-id").val() || "ALL";

        if (!month || !year) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select both month and year.",
            });
            return;
        }

        // Format as "m-Y"
        let date = month + "-" + year;
        window.open("/accounting/ar-detail/print/" + date + "/" + filter + "/" + companyId, "_blank");
    });

    $("#btn-export").on("click", function () {
        // Get company id from localStorage
        const companyId = getCurrentCompanyId();

        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before exporting.",
            });
            return;
        }

        let month = $("#filtermonth").val();
        let year = $("#filteryear").val();
        let filter = $("#textfilterid").val() || "ALL";

        if (!month || !year) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select both month and year.",
            });
            return;
        }

        // Format as "m-Y"
        let date = month + "-" + year;

        window.open("/accounting/ar-detail/excel/" + date + "/" + filter + "/" + companyId, "_blank");
    });
});
