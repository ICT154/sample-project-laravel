// Initialize BroadcastChannel for cross-tab communication
let companyBroadcastChannel;
if (typeof BroadcastChannel !== 'undefined') {
    companyBroadcastChannel = new BroadcastChannel('company-switcher');
}

function getTabId() {
    let tabId = sessionStorage.getItem('current_tab_id');

    if (!tabId) {
        tabId = 'tab_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        sessionStorage.setItem('current_tab_id', tabId);
        // console.info('Generated NEW Tab ID:', tabId);
    } else {
        // console.info('Using EXISTING Tab ID:', tabId);
    }

    window.tabId = tabId;
    return tabId;
}

function getCurrentCompanyId() {
    const tabId = getTabId();
    const sessionCompanyId = sessionStorage.getItem(`company_id_${tabId}`);

    if (sessionCompanyId) {
        // console.info(`Tab ${tabId} - Using stored company:`, sessionCompanyId);
        return sessionCompanyId;
    }

    const localCompanyId = localStorage.getItem('company_id');
    // console.info(`Tab ${tabId} - No stored company, using fallback:`, localCompanyId || 'ALL');

    return localCompanyId || 'ALL';
}

function setCurrentCompanyId(companyId) {
    const tabId = getTabId();

    // Set company for current tab
    sessionStorage.setItem(`company_id_${tabId}`, companyId);

    // Update meta tag
    $('meta[name="company-id"]').attr('content', companyId);

    // console.info(`Tab ${tabId} - Company set to:`, companyId);

    // Setup AJAX headers
    $.ajaxSetup({
        beforeSend: function (xhr) {
            xhr.setRequestHeader('X-Company-ID', companyId);
        }
    });

    // Update localStorage immediately for new tabs
    setLastUsedCompanyId(companyId);

    // Broadcast to other tabs
    broadcastCompanyChange(companyId, tabId);
}

function broadcastCompanyChange(companyId, sourceTabId) {
    if (companyBroadcastChannel) {
        companyBroadcastChannel.postMessage({
            type: 'company-changed',
            companyId: companyId,
            sourceTabId: sourceTabId,
            timestamp: Date.now()
        });
        // console.info(`Broadcasting company change to other tabs: ${companyId} from ${sourceTabId}`);
    }
}

function handleCompanyBroadcast(event) {
    const { type, companyId, sourceTabId, timestamp } = event.data;
    const currentTabId = getTabId();

    if (type === 'company-changed' && sourceTabId !== currentTabId) {
        // console.info(`Tab ${currentTabId} - Received company change from ${sourceTabId}: ${companyId}`);

        // Update localStorage
        setLastUsedCompanyId(companyId);

        // Note: Don't automatically switch the current tab's company
        // This is intentional to maintain tab independence
        // console.info(`Tab ${currentTabId} - Updated localStorage for new tabs, but keeping current selection`);
    }
}


function clearCompanyData() {
    const tabId = getTabId();
    sessionStorage.removeItem(`company_id_${tabId}`);
    $('meta[name="company-id"]').attr('content', 'ALL');
    $('#companySwitcher').val('ALL');
}


function getLastUsedCompanyId() {
    return localStorage.getItem('company_id') || 'ALL';
}

function setLastUsedCompanyId(companyId) {
    localStorage.setItem('company_id', companyId);
}

window.debugTabState = function () {
    const tabId = getTabId();
    const sessionCompany = sessionStorage.getItem(`company_id_${tabId}`);
    const localStorage_company = localStorage.getItem('company_id');
    const metaCompany = $('meta[name="company-id"]').attr('content');
    const switcherValue = $('#companySwitcher').val();

    // console.info('=== TAB DEBUG INFO ===');
    // console.info('Tab ID:', tabId);
    // console.info('SessionStorage Company:', sessionCompany);
    // console.info('LocalStorage Company:', localStorage_company);
    // console.info('Meta Tag Company:', metaCompany);
    // console.info('Switcher Value:', switcherValue);
    // console.info('Current Title:', document.title);
    // console.info('=====================');

    return {
        tabId,
        sessionCompany,
        localStorage_company,
        metaCompany,
        switcherValue,
        title: document.title
    };
}

window.resetTabState = function () {
    const tabId = getTabId();
    sessionStorage.removeItem('current_tab_id');
    sessionStorage.removeItem(`company_id_${tabId}`);
    // console.info('Tab state reset. Please refresh the page.');
}

$(document).ready(function () {
    const tabId = getTabId();
    // console.info('Initializing tab:', tabId);


    let currentCompanyId = getCurrentCompanyId();


    const existingTabCompany = sessionStorage.getItem(`company_id_${tabId}`);
    if (!existingTabCompany) {

        const lastUsed = getLastUsedCompanyId();
        // console.info(`Tab ${tabId} - NEW TAB, setting to last used company:`, lastUsed);
        setCurrentCompanyId(lastUsed);
        currentCompanyId = lastUsed;
    } else {

        // console.info(`Tab ${tabId} - EXISTING TAB, using stored company:`, existingTabCompany);
        currentCompanyId = existingTabCompany;
    }

    $('#companySwitcher').val(currentCompanyId);
    $('meta[name="company-id"]').attr('content', currentCompanyId);
    // console.info(`Tab ${tabId} - Final initialized company:`, currentCompanyId);

    // Setup BroadcastChannel listener
    if (companyBroadcastChannel) {
        companyBroadcastChannel.addEventListener('message', handleCompanyBroadcast);
        // console.info(`Tab ${tabId} - BroadcastChannel listener setup complete`);
    }

    $('#companySwitcher').on('change', function () {
        const selectedCompanyId = $(this).val();

        // Set current company (this will also update localStorage and broadcast to other tabs)
        setCurrentCompanyId(selectedCompanyId);

        // console.info(`Tab ${tabId} - Company changed to:`, selectedCompanyId);


        showCompanyChangeNotification(selectedCompanyId);


        updateCompanyTitle(selectedCompanyId);

        var excludedTableIds = ['table-cb-expense-detail', 'table-account-receivable-detail', 'table-cb-receipt-detail'];

        if ($.fn.DataTable) {
            var tableNodes = $.fn.dataTable.tables({ visible: true });

            $(tableNodes).each(function () {
                var id = this.id || '';
                if (excludedTableIds.includes(id)) return;
                var dt = $(this).DataTable();
                if (dt.ajax) {
                    dt.ajax.reload(null, false);
                }
            });
        }
    });

    // window.addEventListener('storage', function (e) {
    //     if (e.key === 'company_id') {
    //         const tabId = getTabId();
    //         const newCompanyId = e.newValue || 'ALL';
    //         console.info(`Tab ${tabId} - Detected company_id change in another tab:`, newCompanyId);

    //         // Update current tab's session company id
    //         setCurrentCompanyId(newCompanyId);

    //         // Update last used company id
    //         setLastUsedCompanyId(newCompanyId);

    //         // Update UI elements
    //         $('#companySwitcher').val(newCompanyId);
    //         $('meta[name="company-id"]').attr('content', newCompanyId);
    //         updateCompanyTitle(newCompanyId);

    //         // Reload DataTables
    //         if ($.fn.DataTable && $.fn.dataTable.tables().length > 0) {
    //             $.fn.dataTable.tables({
    //                 visible: true,
    //                 api: true
    //             }).each(function () {
    //                 if (this.settings()[0].oInit && this.settings()[0].oInit.ajax) {
    //                     this.ajax.reload();
    //                 }
    //             });
    //         }
    //     }
    // });


    $.ajaxSetup({
        beforeSend: function (xhr) {
            const companyId = getCurrentCompanyId();
            xhr.setRequestHeader('X-Company-ID', companyId);
            // console.info(`Tab ${tabId} - AJAX Request - Company ID:`, companyId);
        }
    });


    updateCompanyTitle(currentCompanyId);


    setTimeout(function () {
        if ($.fn.DataTable && $.fn.dataTable.tables().length > 0) {
            // console.info(`Tab ${tabId} - Reloading DataTables for company:`, currentCompanyId);
            $.fn.dataTable.tables({
                visible: true,
                api: true
            }).each(function () {
                if (this.settings()[0].oInit && this.settings()[0].oInit.ajax) {
                    this.ajax.reload();
                }
            });
        }
    }, 1000);


    function updateTabTitle(companyName) {
        const originalTitle = document.title.split(' - ')[0];
        const shortTabId = getTabId().split('_')[1].substr(-4);

        if (companyName && companyName !== "ALL") {
            document.title = `${originalTitle} - ${companyName} [${shortTabId}]`;
        } else {
            document.title = `${originalTitle} - ALL Companies [${shortTabId}]`;
        }
    }

    function updateCompanyTitle(companyId) {
        const tabId = getTabId();
        // console.info(`Tab ${tabId} - updateCompanyTitle called with:`, companyId);

        if (companyId && companyId !== "ALL") {
            $.ajax({
                url: `/master-data/company/${companyId}/get/name`,
                type: 'GET',
                success: function (response) {
                    $("#company-name-title").text("(" + response + ")");
                    updateTabTitle(response);
                    // console.info(`Tab ${tabId} - Company title updated to:`, response);
                },
                error: function (xhr) {
                    console.info(`Tab ${tabId} - Error getting company name:`, xhr);
                    $("#company-name-title").text("");
                    updateTabTitle("Unknown");
                }
            });
        } else {
            // console.info(`Tab ${tabId} - Setting company title to ALL`);
            $("#company-name-title").text("(ALL)");
            updateTabTitle("ALL");
        }
    }


    $(window).on('focus', function () {
        const tabId = getTabId();
        const currentCompanyId = getCurrentCompanyId();
        // console.info(`Tab ${tabId} focused - Current company:`, currentCompanyId);

        // Update UI elements
        $('#companySwitcher').val(currentCompanyId);
        $('meta[name="company-id"]').attr('content', currentCompanyId);

        // IMPORTANT: Update localStorage with current tab's company selection
        // This ensures new tabs will inherit the company from the most recently active tab
        setLastUsedCompanyId(currentCompanyId);
        // console.info(`Tab ${tabId} - Updated localStorage company to:`, currentCompanyId);

        // Update title if needed
        const currentTitle = document.title;
        const shortTabId = tabId.split('_')[1].substr(-4);
        if (!currentTitle.includes(`[${shortTabId}]`)) {
            updateCompanyTitle(currentCompanyId);
        }

        // Broadcast to other tabs that this tab is now active with this company
        broadcastCompanyChange(currentCompanyId, tabId);
    });


    $(window).on('blur', function () {
        const tabId = getTabId();
        const currentCompanyId = getCurrentCompanyId();
        // console.info(`Tab ${tabId} blurred - Company state maintained:`, currentCompanyId);
    });

    // Show notification when company changes
    function showCompanyChangeNotification(companyId) {
        let companyName = 'All Companies';
        if (companyId !== 'ALL') {
            companyName = $('#companySwitcher option:selected').text().trim();
        }
        Swal.fire({
            toast: true,
            position: 'top-end',
            icon: 'info',
            title: `Switched to ${companyName}`,
            showConfirmButton: false,
            timer: 3000,
            timerProgressBar: true,
            background: '#007bff',
            color: '#fff',
            customClass: {
                popup: 'swal2-toast'
            }
        });
    }

    function addCompanyIndicator() {
        const tabId = getTabId().split('_')[1].substr(-4);
        const companyNameElement = $('#company-name-title');

        if (companyNameElement.length && !$('.company-indicator').length) {
            const indicator = $(`<span class="company-indicator active">Tab ${tabId}</span>`);
            companyNameElement.after(indicator);
        }
    }

    setTimeout(addCompanyIndicator, 500);

    // Cleanup BroadcastChannel when page is unloaded
    $(window).on('beforeunload', function () {
        if (companyBroadcastChannel) {
            companyBroadcastChannel.close();
            // console.info(`Tab ${tabId} - BroadcastChannel closed on page unload`);
        }
    });
});
