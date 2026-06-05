$(function () {
    const url = window.location.href;
    const segments = url.split("/");
    let customerId = segments[segments.length - 1];

    const queryIndex = customerId.indexOf("?");
    if (queryIndex !== -1) {
        customerId = customerId.substring(0, queryIndex);
    }

    $("#btn-search").on("click", function () {
        $("#table-account-receivable").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#textfilter").val("");
        $("#date_from").val("");
        $("#date_to").val("");
        $("#table-account-receivable").DataTable().ajax.reload();
    });

    $("#checkAll").on("change", function () {
        $('input[type="checkbox"]').not(this).prop("checked", this.checked);
    });

    $("#table-account-receivable").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: `/accounting/account-receivable/lov/${customerId}/data`,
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
            { data: "sales_invoice_number", name: "sales_invoice_number" },
            { data: "date", name: "date" },
            { data: "total", name: "total", className: "text-right" },
            {
                data: "total_remaining",
                name: "total_remaining",
                className: "text-right",
            },
            { data: "total_paid", name: "total_paid", className: "text-right" },
        ],
    });

    $("#btn-add-account-receivable").on("click", function () {
        let selectedItems = [];

        Swal.fire({
            title: "Please wait...",
            text: "Adding selected items.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        $(".checkbox-account-receivable:checked").each(function () {
            selectedItems.push({
                id: $(this).val(),
                type: $(this).data("type"),
            });
        });

        if (selectedItems.length === 0) {
            alert("Please select at least one item.");
            return;
        }

        console.log("Selected Account Receivable Items:", selectedItems);

        // Example: Send selected items via AJAX
        $.ajax({
            url: "/accounting/account-receivable/lov/store",
            type: "PUT",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: { selectedItems: selectedItems },
            success: function (response) {
                console.log(response);
                if (response.status) {
                    Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: response.message,
                    });

                    $("#table-account-receivable")
                        .DataTable()
                        .ajax.reload(null, false);
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: "Failed to store LoV: item is already in use.",
                    });
                }
            },
            error: function (error) {
                if (error.status === 400 && error.responseJSON) {
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: error.responseJSON.message,
                    });
                } else {
                    Swal.fire({
                        icon: "error",
                        title: "Error",
                        text: "An error occurred while processing your request.",
                    });
                }
                console.log(error);
            },
        });
    });

    // btn-back
    $("#btn-back").on("click", async function () {
        // Set session to reload
        const saved = await saveSession("accountReceivable_lov_reloadLoV", 1);
        if (!saved) {
            console.error("Failed to save session");
            return;
        }

        const prev = await getSession("accountReceivable_lov_prevPage");
        if (prev) {
            window.location.href = prev;
        } else {
            console.warn("Session value not found");
        }
    });
});

$(document).on("change", 'input[type="checkbox"]:not(#checkAll)', function () {
    const allChecked =
        $('input[type="checkbox"]:not(#checkAll)').length ===
        $('input[type="checkbox"]:checked:not(#checkAll)').length;

    $("#checkAll").prop("checked", allChecked);
});
