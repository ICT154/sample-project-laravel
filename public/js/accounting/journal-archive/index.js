$(function () {
    let today = new Date();
    let currentMonth = String(today.getMonth() + 1).padStart(2, "0"); // Get current month (01-12)
    let currentYear = today.getFullYear(); // Get current year

    // Set default values
    $("#filtermonthstart").val(currentMonth);
    $("#filteryearstart").val(currentYear);
    $("#filtermonthend").val(currentMonth);
    $("#filteryearend").val(currentYear);

    $("#btn-print").on("click", function () {
        let monthStart = $("#filtermonthstart").val();
        let yearStart = $("#filteryearstart").val();
        let monthEnd = $("#filtermonthend").val();
        let yearEnd = $("#filteryearend").val();
        let filter = $("#textfilter").val();

        if (!monthStart || !yearStart || !monthEnd || !yearEnd) {
            alert("Please select both month and year.");
            return;
        }

        // Format as "m-Y"
        let dateStart = monthStart + "-" + yearStart;
        let dateEnd = monthEnd + "-" + yearEnd;

        window.open(
            "/accounting/journal-archive/print/" +
                dateStart +
                "/" +
                dateEnd +
                "/" +
                filter,
            "_blank"
        );
    });
});
