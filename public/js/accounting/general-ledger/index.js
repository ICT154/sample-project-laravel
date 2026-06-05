$(function () {
    let today = new Date();
    let currentMonth = String(today.getMonth() + 1).padStart(2, "0");
    let currentYear = today.getFullYear();

    let selectedAccounts = []; // Array to store selected accounts

    // Initialize Select2 with AJAX search
    function initializeSelect2() {
        let companyId = $('meta[name="company-id"]').attr("content");
        if (companyId === "ALL") {
            const storedCompanyId = localStorage.getItem("company_id");
            if (storedCompanyId) {
                companyId = storedCompanyId;
            }
        }

        $("#textfilter").select2({
            placeholder: "Search and select accounts...",
            allowClear: true,
            multiple: true,
            width: '100%',
            minimumInputLength: 0, // Allow search with 0 characters
            ajax: {
                url: "/master-data/chart-of-account/autocomplete",
                dataType: "json",
                delay: 250, // Wait 250ms after user stops typing
                data: function (params) {
                    return {
                        search: params.term || "", // Search term
                        ...(companyId && companyId.toLowerCase() !== "all"
                            ? { company: companyId }
                            : {}),
                    };
                },
                processResults: function (data) {
                    return {
                        results: data.map(function (account) {
                            return {
                                id: account.id,
                                text: account.label,
                                name: account.name,
                                number: account.number
                            };
                        })
                    };
                },
                cache: true
            },
            templateResult: formatAccountOption,
            templateSelection: formatAccountSelection,
            escapeMarkup: function (markup) { return markup; },
            language: {
                noResults: function () {
                    return "No accounts found";
                },
                searching: function () {
                    return "Searching...";
                },
                inputTooShort: function () {
                    return "Start typing to search accounts...";
                },
                loadingMore: function () {
                    return "Loading more results...";
                }
            }
        });

        // Restore selected values after re-initialization
        if (selectedAccounts.length > 0) {
            // Create options for already selected accounts
            selectedAccounts.forEach(function (account) {
                const option = new Option(account.name, account.id, true, true);
                $("#textfilter").append(option);
            });
            $("#textfilter").trigger('change');
        }
    }

    // Format account option in dropdown
    function formatAccountOption(account) {
        if (!account.id || account.loading) {
            return account.text;
        }

        // Handle case where account has number and name separately
        if (account.number && account.name) {
            return `<div style="font-size: 13px;">
                        <strong>${account.number} - ${account.name}</strong>
                    </div>`;
        }

        // Fallback to text if structured data not available
        return `<div style="font-size: 13px;">
                    <strong>${account.text}</strong>
                </div>`;
    }

    // Format selected account
    function formatAccountSelection(account) {
        return account.text || account.id;
    }



    // Handle Select2 change event
    $(document).on('change', '#textfilter', function () {
        const selectedValues = $(this).val() || [];
        const selectedOptions = $(this).find('option:selected');

        // Clear current selection and rebuild from selected values
        selectedAccounts = [];
        $("#selectedAccounts").empty();

        selectedOptions.each(function () {
            const accountId = $(this).val();
            const accountText = $(this).text();
            if (accountId && accountText) {
                addAccountTag(parseInt(accountId), accountText, false); // false = don't update select
            }
        });

        // Update hidden input
        updateSelectedAccountsInput();

        // Show/hide container
        if (selectedAccounts.length > 0) {
            $("#selectedAccountsContainer").show();
        } else {
            $("#selectedAccountsContainer").hide();
        }
    });

    // Function to add account tag
    function addAccountTag(accountId, accountName, updateSelect = true) {
        // Check if account already selected
        if (selectedAccounts.some(account => account.id == accountId)) {
            return; // Don't add duplicate
        }

        // Add to selected accounts array
        selectedAccounts.push({ id: accountId, name: accountName });

        // Create tag element
        const tag = $(`
            <div class="account-tag" data-account-id="${accountId}">
                ${accountName}
                <span class="remove-tag" title="Remove">&times;</span>
            </div>
        `);

        // Add tag to container
        $("#selectedAccounts").append(tag);

        // Show container if hidden
        $("#selectedAccountsContainer").show();

        // Update Select2 if needed
        if (updateSelect) {
            // Create option and add to Select2 if it doesn't exist
            if ($("#textfilter").find(`option[value="${accountId}"]`).length === 0) {
                const option = new Option(accountName, accountId, true, true);
                $("#textfilter").append(option);
            }

            const currentValues = $("#textfilter").val() || [];
            if (!currentValues.includes(accountId.toString())) {
                currentValues.push(accountId.toString());
                $("#textfilter").val(currentValues).trigger('change');
            }
        }

        // Update hidden input with selected IDs
        updateSelectedAccountsInput();
    }

    // Function to remove account tag
    $(document).on('click', '.remove-tag', function () {
        const accountId = $(this).closest('.account-tag').data('account-id');

        // Remove from array
        selectedAccounts = selectedAccounts.filter(account => account.id != accountId);

        // Remove tag element
        $(this).closest('.account-tag').remove();

        // Unselect from Select2
        const currentValues = $("#textfilter").val() || [];
        const updatedValues = currentValues.filter(value => value != accountId);
        $("#textfilter").val(updatedValues).trigger('change');

        // Hide container if no accounts selected
        if (selectedAccounts.length === 0) {
            $("#selectedAccountsContainer").hide();
        }

        // Update hidden input
        updateSelectedAccountsInput();
    });

    // Clear all accounts
    $("#clearAllAccounts").on('click', function () {
        selectedAccounts = [];
        $("#selectedAccounts").empty();
        $("#selectedAccountsContainer").hide();

        // Clear Select2 properly
        $("#textfilter").empty().val(null).trigger('change');
        updateSelectedAccountsInput();
    });

    // Function to update hidden input
    function updateSelectedAccountsInput() {
        const accountIds = selectedAccounts.map(account => account.id);
        $("#textfilterids").val(accountIds.join(','));
        console.log('Selected account IDs:', accountIds);
    }

    // Function to get selected account names for display
    function getSelectedAccountNames() {
        if (selectedAccounts.length === 0) {
            return 'ALL';
        }
        if (selectedAccounts.length === 1) {
            return selectedAccounts[0].name;
        }
        return selectedAccounts.length + ' accounts selected';
    }

    // Set default values
    $("#filtermonth").val(currentMonth);
    $("#filteryear").val(currentYear);

    // Initialize Select2 on page load
    initializeSelect2();

    $("#btn-print").on("click", function () {
        // Get company id.
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");


        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before saving.",
            });
            return;
        }

        let month = $("#filtermonth").val();
        let year = $("#filteryear").val();
        let accountIds = $("#textfilterids").val(); // Get multiple account IDs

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

        // Build URL with multiple account IDs as query parameter
        let url = "/accounting/general-ledger/print/" + date + "?company_id=" + companyId;
        if (accountIds) {
            url += "&account_ids=" + accountIds;
        }

        window.open(url, "_blank");
    });

    $("#btn-export").on("click", function () {
        // Get company id.
        const params = new URLSearchParams(window.location.search);
        let companyId = $('meta[name="company-id"]').attr("content");


        if (companyId == "ALL") {
            Swal.fire({
                icon: "warning",
                title: "Oops...",
                text: "Please select a company first before saving.",
            });
            return;
        }

        let month = $("#filtermonth").val();
        let year = $("#filteryear").val();
        let accountIds = $("#textfilterids").val(); // Get multiple account IDs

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

        // Build URL with multiple account IDs as query parameter
        let url = "/accounting/general-ledger/excel/" + date + "?company_id=" + companyId;
        if (accountIds) {
            url += "&account_ids=" + accountIds;
        }

        window.open(url, "_blank");
    });
});
