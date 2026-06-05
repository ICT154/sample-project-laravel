/**
 * Global Tooltip Initializer
 * Adds tooltips to all buttons that don't already have them.
 */

$(function () {
    // Icon to Tooltip mapping
    const iconMap = {
        'fa-pencil': 'Edit',
        'fa-edit': 'Edit',
        'fa-trash': 'Delete',
        'fa-trash-o': 'Delete',
        'fa-plus': 'Add',
        'fa-search': 'Search',
        'fa-refresh': 'Reset',
        'fa-save': 'Save',
        'fa-paper-plane': 'Post',
        'fa-undo': 'Unpost',
        'fa-file-text': 'Details',
        'fa-info': 'Detail',
        'fa-print': 'Print',
        'fa-file-excel-o': 'Export Excel',
        'fa-eye': 'View',
        'fa-money': 'Pay',
        'fa-check': 'Approve',
        'fa-times': 'Reject',
        'fa-cog': 'Settings',
        'fa-fullscreen': 'Fullscreen',
        'fa-eye-close': 'Lock',
        'fa-off': 'Logout',
        'fa-upload': 'Upload',
        'fa-download': 'Download',
        'fa-key': 'License'
    };

    // Specific class mapping for more accuracy
    const classMap = {
        'btn-create-sales-invoice': 'Create Invoice',
        'btn-create-purchase-invoice': 'Create Invoice',
        'btn-edit-chart-of-account': 'Edit Account',
        'btn-toggle-company': 'Toggle Status',
        'btn-set-licence': 'Set License'
    };

    function getTooltipFromIcon($element) {
        // Check specific class map first
        for (const [className, title] of Object.entries(classMap)) {
            if ($element.hasClass(className)) {
                return title;
            }
        }

        // Find icon
        const $icon = $element.find('i[class^="fa"], span[class^="glyphicon"]');
        if ($icon.length === 0) return null;

        const classes = $icon.attr('class').split(/\s+/);

        // Handle Toggles specifically
        if (classes.includes('fa-toggle-on')) return 'Deactivate';
        if (classes.includes('fa-toggle-off')) return 'Activate';

        // Check icon map
        for (const cls of classes) {
            if (iconMap[cls]) return iconMap[cls];
            // Handle glyphicon
            const glyphName = cls.replace('glyphicon-', 'fa-');
            if (iconMap[glyphName]) return iconMap[glyphName];
        }

        return null;
    }

    // Function to add tooltips attributes to elements
    function addTooltips(context) {
        // Using a set of selectors to identify button-like elements
        const selector = 'button, a.btn, input[type="button"], input[type="submit"], input[type="reset"]';
        const $elements = $(context).find(selector).addBack(selector);

        $elements.each(function () {
            const $this = $(this);

            // Skip if already has tooltip or title
            if ($this.attr('title') || $this.attr('data-original-title') || $this.data('toggle') === 'tooltip') {
                return;
            }

            // Get text content or aria-label
            let title = $this.text().trim();

            // If no text, try aria-label or value
            if (!title) {
                title = $this.attr('aria-label') || $this.attr('value');
            }

            // If still no title, try to infer from icon
            if (!title) {
                title = getTooltipFromIcon($this);
            }

            // Check if disabled
            if ($this.prop('disabled') || $this.hasClass('disabled')) {
                if (title) {
                    title += " (disabled)";
                }
            }

            // Apply tooltip attributes if we have a valid title
            if (title) {
                $this.attr('title', title);
                $this.attr('data-toggle', 'tooltip');

                // Manually fix for elements that might have been initialized empty
                // This ensures Bootstrap picks up the new title
                if ($this.data('bs.tooltip')) {
                    $this.tooltip('dispose');
                    $this.tooltip();
                }
            }
        });
    }

    // Initialize tooltips using event delegation (Best practice for dynamic content)
    // This effectively initializes tooltips on document body for any element with data-toggle="tooltip"
    // even if it appears later.
    $('body').tooltip({
        selector: '[data-toggle="tooltip"]',
        trigger: 'hover'
    });

    // Initial run to add attributes
    addTooltips(document.body);

    // Watch for DataTables draw event specifically
    $(document).on('draw.dt', function (e, settings) {
        if (settings && settings.nTable) {
            addTooltips(settings.nTable);
        } else {
            addTooltips(document.body);
        }
    });

    // backup Observer for non-DataTables dynamic content
    const observer = new MutationObserver(function (mutations) {
        let shouldRun = false;
        mutations.forEach(function (mutation) {
            if (mutation.addedNodes.length) {
                shouldRun = true;
            }
        });

        if (shouldRun) {
            addTooltips(document.body);
        }
    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
});
