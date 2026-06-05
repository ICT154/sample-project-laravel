/*
 * TEMPLATE: DataTable Index dengan Loading Spinner
 * 
 * Ganti kode DataTable yang lama dengan template ini
 * Sesuaikan bagian yang diberi komentar "CUSTOMIZE"
 */

$(function () {
    // CUSTOMIZE: Ganti selector table dan URL sesuai module Anda
    const { dataTable, loader } = initDataTableWithLoader("#table-YOUR_MODULE", {
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        ajax: {
            url: "/YOUR_MODULE/data", // CUSTOMIZE: URL data endpoint
            type: "POST",
            headers: {
                "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
            },
            data: function (data) {
                // CUSTOMIZE: Tambahkan filter data sesuai form Anda
                data.filter = $("#filter").val();
                data.textfilter = $("#textfilter").val();
                // data.date_from = $("#date_from").val();
                // data.date_to = $("#date_to").val();
                // data.customfilter = $("#customfilter").val();
            },
            // CUSTOMIZE: Jika ada callback dataSrc untuk summary/footer
            // dataSrc: function (json) {
            //     $("#total-footer").text(json.summary.total);
            //     return json.data;
            // },
        },
        columns: [
            // CUSTOMIZE: Sesuaikan columns dengan struktur data Anda
            {
                data: "DT_RowIndex",
                name: "DT_RowIndex",
                className: "text-center",
                orderable: false,
                searchable: false,
            },
            {
                data: "actions",
                name: "actions",
                orderable: false,
                searchable: false,
                className: "text-center",
            },
            { data: "name", name: "name" },
            // Tambahkan columns lainnya...
        ],
    }, {
        // CUSTOMIZE: Opsional - ubah jenis spinner jika diperlukan
        // spinnerType: 'default', // 'default', 'pulse', 'dots', 'ripple'
        // message: 'Loading data...'
    });

    // CUSTOMIZE: Setup buttons sesuai yang ada di halaman Anda
    // Button Search
    setupSearchButton("#btn-search", "#table-YOUR_MODULE", loader);

    // Button Export (jika ada)
    // setupExportButton("#btn-export", "/YOUR_MODULE/excel", loader);

    // CUSTOMIZE: Event handlers lain dengan loading indicator
    $("#filter").on("change", function () {
        loader.showWithMessage('Filtering data...');
        $("#table-YOUR_MODULE").DataTable().ajax.reload();
    });

    $("#btn-reset").on("click", function () {
        // CUSTOMIZE: Reset semua filter sesuai form Anda
        $("#filter").val("");
        $("#textfilter").val("");
        // $("#date_from").val("");
        // $("#date_to").val("");

        loader.showWithMessage('Resetting filters...');
        $("#table-YOUR_MODULE").DataTable().ajax.reload();
    });

    // CUSTOMIZE: Tambahkan event handlers lain yang diperlukan
    // Contoh: button add
    $("#btn-add-YOUR_MODULE").on("click", function () {
        window.open("/YOUR_MODULE/create");
    });

    // Contoh: button edit (dengan event delegation)
    $(document).on("click", ".btn-edit-YOUR_MODULE", function () {
        let encryptedId = $(this).data("id");
        window.open(`/YOUR_MODULE/${encodeURIComponent(encryptedId)}/edit`);
    });

    // Contoh: button delete (dengan confirmation)
    $(document).on("click", ".btn-delete-YOUR_MODULE", function () {
        let encryptedId = $(this).data("id");

        Swal.fire({
            title: "Are you sure you want to delete this record?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!",
            cancelButtonText: "Cancel",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/YOUR_MODULE/${encodeURIComponent(encryptedId)}`,
                    type: "DELETE",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
                    },
                    success: function (response) {
                        if (response.success) {
                            Swal.fire("Deleted!", "Record has been deleted.", "success");
                            $("#table-YOUR_MODULE").DataTable().ajax.reload();
                        }
                    },
                    error: function (xhr, status, error) {
                        console.error(xhr.responseText);
                        Swal.fire("Error!", "Failed to delete record.", "error");
                    },
                });
            }
        });
    });

    // Contoh: toggle status
    $(document).on("click", ".btn-toggle-YOUR_MODULE", function () {
        let encryptedId = $(this).data("id");
        let status = $(this).data("status");
        let message = status == 1 ? "deactivate" : "activate";

        Swal.fire({
            title: `Are you sure you want to ${message} this record?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes",
            cancelButtonText: "No",
        }).then((result) => {
            if (result.isConfirmed) {
                $.ajax({
                    url: `/YOUR_MODULE/${encodeURIComponent(encryptedId)}/toggle`,
                    type: "POST",
                    headers: {
                        "X-CSRF-TOKEN": $('meta[name="csrf-token"]').attr("content"),
                    },
                    data: { status: status },
                    success: function (response) {
                        if (response.status) {
                            Swal.fire("Updated!", "Status has been updated.", "success");
                            $("#table-YOUR_MODULE").DataTable().ajax.reload();
                        }
                    },
                });
            }
        });
    });

    // CUSTOMIZE: Jika ada expandable rows (detail)
    // $("#table-YOUR_MODULE tbody").on("click", "td.dt-control", function () {
    //     var table = $("#table-YOUR_MODULE").DataTable();
    //     var tr = $(this).closest("tr");
    //     var row = table.row(tr);
    //     var icon = $(this).find(".toggle-icon");

    //     if (row.child.isShown()) {
    //         row.child.hide();
    //         tr.removeClass("shown");
    //         icon.removeClass("fa-minus-square").addClass("fa-plus-square");
    //     } else {
    //         row.child("Loading details...").show();
    //         tr.addClass("shown");
    //         icon.removeClass("fa-plus-square").addClass("fa-minus-square");

    //         // Fetch details via AJAX
    //         let encryptedId = row.data().encrypted_id;
    //         $.get(`/YOUR_MODULE/${encodeURIComponent(encryptedId)}/details`)
    //             .done(function (response) {
    //                 row.child(response.html).show();
    //             })
    //             .fail(function () {
    //                 row.child("Error loading details").show();
    //             });
    //     }
    // });

    // CUSTOMIZE: Jika ada autocomplete
    // $("#customer_name").initializeAutocomplete(
    //     "/master-data/customer/autocomplete",
    //     2,
    //     function (item) {
    //         $(this).val(item.label);
    //         $("#customer_id").val(item.value);
    //     }
    // );
});

/*
 * CATATAN PENGGUNAAN:
 * 
 * 1. Ganti semua "YOUR_MODULE" dengan nama module yang sesuai
 * 2. Sesuaikan URL endpoint dengan struktur routing Anda
 * 3. Sesuaikan struktur columns dengan data yang diterima dari server
 * 4. Tambahkan/hapus event handlers sesuai kebutuhan
 * 5. Uncomment bagian yang diperlukan (export, detail, autocomplete, dll)
 * 6. Test thoroughly setelah implementasi
 */
