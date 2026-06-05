$(function () {
    const url = window.location.href;
    const segments = url.split("/");
    let supplierId = segments[segments.length - 1];

    const queryIndex = supplierId.indexOf("?");
    if (queryIndex !== -1) {
        supplierId = supplierId.substring(0, queryIndex);
    }

    $("#btn-search").on("click", function () {
        $("#table-account-payable").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        $("#textfilter").val("");
        $("#date_from").val("");
        $("#date_to").val("");
        $("#table-account-payable").DataTable().ajax.reload();
    });

    $("#checkAll").on("change", function () {
        $('input[type="checkbox"]').not(this).prop("checked", this.checked);
    });

    $("#table-account-payable").DataTable({
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        processing: true,
        serverSide: true,
        ajax: {
            url: `/accounting/account-payable/lov/${supplierId}/data`,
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
                data: "purchase_invoice_number",
                name: "purchase_invoice_number",
            },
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

    $("#btn-back").on("click", async function () {
        // Set session to reload
        const saved = await saveSession("accountPayable_lov_reloadLoV", 1);
        if (!saved) {
            console.error("Failed to save session");
            return;
        }

        const prev = await getSession("accountPayable_lov_prevPage");
        if (prev) {
            window.location.href = prev;
        } else {
            console.warn("Session value not found");
        }
    });

    $("#btn-add-account-payable").on("click", function () {
        let selectedItems = [];

        Swal.fire({
            title: "Please wait...",
            text: "Adding selected items.",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        $(".checkbox-account-payable:checked").each(function () {
            selectedItems.push({
                id: $(this).val(),
                type: $(this).data("type"),
            });
        });

        if (selectedItems.length === 0) {
            Swal.fire({
                icon: "warning",
                title: "No Items Selected",
                text: "Please select at least one item to add.",
            });
            return;
        }

        // Example: Send selected items via AJAX
        $.ajax({
            url: "/accounting/account-payable/lov/store",
            type: "PUT",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: { selectedItems: selectedItems },
            success: function (response) {
                if (response.status) {
                    Swal.fire({
                        icon: "success",
                        title: "Success",
                        text: response.message,
                    });

                    $("#table-account-payable")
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
