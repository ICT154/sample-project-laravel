$(function () {
    const url = window.location.href;
    const segments = url.split("/");
    const lastSegment = segments[segments.length - 1];
    const customerId = lastSegment.split("?")[0];

    $("#checkAll").on("change", function () {
        $('input[type="checkbox"]').not(this).prop("checked", this.checked);
    });

    $("#btn-search").on("click", function () {
        $("#table-sales-invoice").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#textfilter").val("");
        $("#date_from").val("");
        $("#date_to").val("");
        $("#table-sales-invoice").DataTable().ajax.reload();
    });

    $("#table-sales-invoice").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: `/sales/billing/lov/${customerId}/data`,
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                data.textfilter = $("#textfilter").val();
                data.date_from = $("#date_from").val();
                data.date_to = $("#date_to").val();
            },
        },
        columns: [
            {
                data: "checkbox",
                name: "checkbox",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
            {
                data: "DT_RowIndex",
                name: "DT_RowIndex",
                className: "text-center",
                orderable: false,
                searchable: false,
            },
            {
                data: "number",
                name: "number",
            },
            {
                data: "date",
                name: "date",
            },
            { data: "total", name: "total", className: "text-right" },
        ],
    });

    $("#btn-add-billing").on("click", function () {
        let selectedItems = [];

        Swal.fire({
            title: "Please wait...",
            text: "Adding selected items.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        $(".checkbox-sales-invoice:checked").each(function () {
            selectedItems.push($(this).val());
        });

        if (selectedItems.length === 0) {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select at least an item.",
            });
            return;
        }

        $.ajax({
            url: "/sales/billing/lov/store",
            type: "PUT",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: { selectedItems: selectedItems },
            success: function (response) {
                (async () => {
                    // Set session to reload
                    const saved = await saveSession("billing_lov_reloadLoV", 1);
                    if (!saved) {
                        console.error("Failed to save session");
                        return;
                    }

                    const prev = await getSession("billing_lov_prevPage");
                    if (prev) {
                        await Swal.fire({
                            icon: "success",
                            title: "Success",
                            text: "Items added successfully.",
                        });
                        window.location.href = prev;
                    } else {
                        console.warn("Session value not found");
                    }
                })();
            },
            error: function (error) {
                Swal.fire({
                    icon: "warning",
                    title: "Oops...",
                    text: "Failed to add items.",
                });
                console.error(error);
            },
        });
    });
});

$(document).on("change", 'input[type="checkbox"]:not(#checkAll)', function () {
    const allChecked =
        $('input[type="checkbox"]:not(#checkAll)').length ===
        $('input[type="checkbox"]:checked:not(#checkAll)').length;

    $("#checkAll").prop("checked", allChecked);
});
