/**
 * DataTable Loading Helper
 * Provides custom loading indicators for DataTables
 */
class DataTableLoader {
    constructor(tableSelector, options = {}) {
        this.table = $(tableSelector);
        this.tableWrapper = this.table.closest('.dataTables_wrapper');
        this.options = {
            spinnerType: 'default', // 'default', 'pulse', 'dots', 'ripple'
            message: 'Loading data...',
            messageSearch: 'Searching...',
            messageExport: 'Exporting data...',
            ...options
        };

        this.init();
    }

    init() {
        this.createOverlay();
        this.bindEvents();
    }

    createOverlay() {
        // Create overlay wrapper
        this.overlay = $(`
            <div class="datatable-loading-overlay">
                <div class="custom-dt-processing">
                    ${this.getSpinnerHTML()}
                    <div class="message">${this.options.message}</div>
                </div>
            </div>
        `);

        // Add wrapper class to table container
        this.table.closest('.table-responsive, .card-box').addClass('datatable-loading-wrapper').append(this.overlay);
    }

    getSpinnerHTML() {
        switch (this.options.spinnerType) {
            case 'pulse':
                return '<div class="spinner pulse-spinner"></div>';
            case 'dots':
                return '<div class="spinner dots-spinner"><div></div><div></div><div></div><div></div></div>';
            case 'ripple':
                return '<div class="spinner ripple-spinner"><div></div><div></div></div>';
            default:
                return '<div class="spinner loading-spinner"></div>';
        }
    }

    show(message = null) {
        if (message) {
            this.overlay.find('.message').text(message);
        }
        this.overlay.addClass('active');
        this.overlay.find('.custom-dt-processing').addClass('show');
    }

    hide() {
        this.overlay.removeClass('active');
        this.overlay.find('.custom-dt-processing').removeClass('show');
    }

    bindEvents() {
        const self = this;

        // Show loading on ajax start
        this.table.on('preXhr.dt', function (e, settings, data) {
            self.show();
        });

        // Hide loading on ajax complete
        this.table.on('xhr.dt', function (e, settings, json, xhr) {
            self.hide();
        });

        // Handle ajax errors
        this.table.on('error.dt', function (e, settings, techNote, message) {
            self.hide();
            console.error('DataTable error:', message);
        });
    }

    // Method to show loading for specific actions
    showWithMessage(message) {
        this.show(message);
    }

    // Method to update message while loading
    updateMessage(message) {
        if (this.overlay.hasClass('active')) {
            this.overlay.find('.message').text(message);
        }
    }
}

/**
 * Enhanced DataTable initialization with loading
 */
function initDataTableWithLoader(tableSelector, dataTableOptions = {}, loaderOptions = {}) {
    // Default DataTable options with processing disabled
    const defaultDTOptions = {
        processing: false, // Disable default processing indicator
        serverSide: true,
        dom: "lrtip",
        searching: false,
        lengthChange: true,
        pageLength: 10,
        stateSave: true,
        ...dataTableOptions
    };

    // Initialize DataTable
    const dataTable = $(tableSelector).DataTable(defaultDTOptions);

    // Initialize custom loader
    const loader = new DataTableLoader(tableSelector, loaderOptions);

    return {
        dataTable: dataTable,
        loader: loader
    };
}

/**
 * Helper function for search buttons
 */
function setupSearchButton(buttonSelector, tableSelector, loader = null) {
    $(buttonSelector).on('click', function () {
        if (loader) {
            loader.showWithMessage('Searching data...');
        }
        $(tableSelector).DataTable().ajax.reload();
    });
}

/**
 * Helper function for export buttons
 */
function setupExportButton(buttonSelector, exportUrl, loader = null) {
    $(buttonSelector).on('click', function () {
        if (loader) {
            loader.showWithMessage('Preparing export...');
        }

        // Get current filter data
        const filterData = {};
        $('input[id*="filter"], select[id*="filter"]').each(function () {
            const name = $(this).attr('name') || $(this).attr('id');
            if (name) {
                filterData[name] = $(this).val();
            }
        });

        // Create form and submit
        const form = $('<form>', {
            method: 'POST',
            action: exportUrl
        });

        // Add CSRF token
        form.append($('<input>', {
            type: 'hidden',
            name: '_token',
            value: $('meta[name="csrf-token"]').attr('content')
        }));

        // Add filter data
        Object.keys(filterData).forEach(key => {
            form.append($('<input>', {
                type: 'hidden',
                name: key,
                value: filterData[key]
            }));
        });

        $('body').append(form);
        form.submit();
        form.remove();

        // Hide loader after a short delay
        if (loader) {
            setTimeout(() => {
                loader.hide();
            }, 1000);
        }
    });
}

/**
 * Global initialization for all DataTables
 */
$(document).ready(function () {
    // Add loading CSS if not already included
    if ($('#datatable-loading-css').length === 0) {
        $('head').append('<link id="datatable-loading-css" rel="stylesheet" type="text/css" href="/css/datatable-loading.css">');
    }
});

// Export to global scope
window.DataTableLoader = DataTableLoader;
window.initDataTableWithLoader = initDataTableWithLoader;
window.setupSearchButton = setupSearchButton;
window.setupExportButton = setupExportButton;
