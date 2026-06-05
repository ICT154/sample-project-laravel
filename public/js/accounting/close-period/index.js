$(function () {
    let today = new Date();
    let currentMonth = String(today.getMonth() + 1).padStart(2, "0");
    let currentYear = today.getFullYear();

    // Set default values
    $("#filtermonth").val(currentMonth);
    $("#filteryear").val(currentYear);
    const { dataTable, loader } = initDataTableWithLoader("#table-close-period", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: "/accounting/close-period/data",
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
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
            { data: "name", name: "name" },
            { data: "date", name: "date", className: "text-center" },
            {
                data: "year_closed",
                name: "year_closed",
                className: "text-center",
            },
        ],
    });

    $("#btn-close").on("click", function () {
        let month = $("#filtermonth").val();
        let year = $("#filteryear").val();

        Swal.fire({
            title: "Are you sure you want to close this period?",
            text: "This action cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            showCancelButton: true,
            confirmButtonText: "Yes, close period.",
        }).then((result) => {
            if (!result.isConfirmed) {
                return;
            }

            // TODO: Close the period.
            $.ajax({
                url: "/accounting/close-period/close",
                method: "POST",
                data: JSON.stringify({ year, month }),
                contentType: "application/json",
                headers: {
                    "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr(
                        "content"
                    ),
                },
                success: function (response) {
                    window.location.reload();
                },
                error: function (xhr) {
                    console.error("Error closing period:", xhr.responseText);
                },
            });
        });
    });
});
