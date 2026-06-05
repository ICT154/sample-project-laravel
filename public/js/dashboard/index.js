function drawOrderChart(
    orders,
    chartId,
    chartTitle,
    comparatorTitle,
    currentTitle
) {
    const ctx = $("#" + chartId);

    const labels = orders.slice(1, 7).map((o) => o.date);
    const data = orders.slice(1, 7).map((o) => o.total);
    const dataComparator = orders.slice(0, 6).map((o) => o.total);

    new Chart(ctx, {
        type: "bar",
        data: {
            labels,
            datasets: [
                {
                    label: comparatorTitle,
                    data: dataComparator,
                    backgroundColor: "rgba(153, 102, 255, 0.6)",
                    borderColor: "rgba(153, 102, 255, 1)",
                    borderWidth: 1,
                },
                {
                    label: currentTitle,
                    data: data,
                    backgroundColor: "rgba(75, 192, 192, 0.6)",
                    borderColor: "rgba(75, 192, 192, 1)",
                    borderWidth: 1,
                },
            ],
        },
        options: {
            plugins: {
                title: {
                    display: true,
                    text: chartTitle,
                },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function (value) {
                            return "Rp " + value.toLocaleString();
                        },
                    },
                },
            },
        },
    });
}

drawOrderChart(
    salesOrders,
    "sales-order-chart",
    "Sales Orders",
    "Yesterday Sales",
    "Today Sales"
);
drawOrderChart(
    purchaseOrders,
    "purchase-order-chart",
    "Purchase Orders",
    "Yesterday Purchase",
    "Today Purchase"
);
