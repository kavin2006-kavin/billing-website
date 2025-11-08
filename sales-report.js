// Sales report page functionality

let salesCharts = {
    daily: null,
    monthly: null,
    topItems: null
};

// Load sales data and generate reports
function loadSalesData() {
    const year = parseInt(document.getElementById('year-select').value);
    const month = parseInt(document.getElementById('month-select').value);
    
    const startDate = new Date(year, month, 1);
    const endDate = new Date(year, month + 1, 0, 23, 59, 59);
    
    const orders = getOrdersByDateRange(startDate, endDate);
    
    generateCharts(orders);
    calculateStatistics(orders);
}

// Generate charts
function generateCharts(orders) {
    // Daily sales data
    const dailyData = getDailySalesData(orders);
    generateDailyChart(dailyData);
    
    // Monthly summary
    const monthlyData = getMonthlySummary(orders);
    generateMonthlyChart(monthlyData);
    
    // Top selling items
    const topItemsData = getTopSellingItems(orders);
    generateTopItemsChart(topItemsData);
}

// Get daily sales data
function getDailySalesData(orders) {
    const dailySales = {};
    
    orders.forEach(order => {
        const date = new Date(order.timestamp);
        const day = date.getDate();
        if (!dailySales[day]) {
            dailySales[day] = 0;
        }
        dailySales[day] += order.total;
    });
    
    const year = parseInt(document.getElementById('year-select').value);
    const month = parseInt(document.getElementById('month-select').value);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const labels = [];
    const data = [];
    
    for (let day = 1; day <= daysInMonth; day++) {
        labels.push(`Day ${day}`);
        data.push(dailySales[day] || 0);
    }
    
    return { labels, data };
}

// Get monthly summary
function getMonthlySummary(orders) {
    const summary = {
        totalRevenue: orders.reduce((sum, order) => sum + order.total, 0),
        totalOrders: orders.length,
        averageOrder: orders.length > 0 
            ? orders.reduce((sum, order) => sum + order.total, 0) / orders.length 
            : 0
    };
    
    return summary;
}

// Get top selling items
function getTopSellingItems(orders) {
    const itemCounts = {};
    
    orders.forEach(order => {
        order.items.forEach(item => {
            if (!itemCounts[item.name]) {
                itemCounts[item.name] = 0;
            }
            itemCounts[item.name] += item.quantity;
        });
    });
    
    // Sort by quantity and get top 5
    const sortedItems = Object.entries(itemCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
    
    return {
        labels: sortedItems.map(item => item[0]),
        data: sortedItems.map(item => item[1])
    };
}

// Generate daily sales chart
function generateDailyChart(dailyData) {
    const ctx = document.getElementById('daily-chart');
    if (!ctx) return;
    
    if (salesCharts.daily) {
        salesCharts.daily.destroy();
    }
    
    salesCharts.daily = new Chart(ctx, {
        type: 'line',
        data: {
            labels: dailyData.labels,
            datasets: [{
                label: 'Daily Sales (₹)',
                data: dailyData.data,
                borderColor: 'rgb(75, 192, 192)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return '₹' + value.toFixed(2);
                        }
                    }
                }
            }
        }
    });
}

// Generate monthly summary chart
function generateMonthlyChart(monthlyData) {
    const ctx = document.getElementById('monthly-chart');
    if (!ctx) return;
    
    if (salesCharts.monthly) {
        salesCharts.monthly.destroy();
    }
    
    salesCharts.monthly = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Total Revenue', 'Total Orders', 'Avg Order Value'],
            datasets: [{
                label: 'Sales Metrics',
                data: [
                    monthlyData.totalRevenue,
                    monthlyData.totalOrders,
                    monthlyData.averageOrder
                ],
                backgroundColor: [
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(255, 206, 86, 0.6)'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed.y;
                            if (label === 'Total Orders') {
                                return label + ': ' + value;
                            }
                            return label + ': ₹' + value.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// Generate top items chart
function generateTopItemsChart(topItemsData) {
    const ctx = document.getElementById('top-items-chart');
    if (!ctx) return;
    
    if (salesCharts.topItems) {
        salesCharts.topItems.destroy();
    }
    
    if (topItemsData.labels.length === 0) {
        ctx.parentElement.innerHTML = '<p>No sales data available for this period.</p>';
        return;
    }
    
    salesCharts.topItems = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: topItemsData.labels,
            datasets: [{
                label: 'Quantity Sold',
                data: topItemsData.data,
                backgroundColor: [
                    'rgba(255, 99, 132, 0.6)',
                    'rgba(54, 162, 235, 0.6)',
                    'rgba(255, 206, 86, 0.6)',
                    'rgba(75, 192, 192, 0.6)',
                    'rgba(153, 102, 255, 0.6)'
                ]
            }]
        },
        options: {
            responsive: true
        }
    });
}

// Calculate and display statistics
function calculateStatistics(orders) {
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const totalOrders = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    
    document.getElementById('total-revenue').textContent = `₹${totalRevenue.toFixed(2)}`;
    document.getElementById('total-orders').textContent = totalOrders;
    document.getElementById('avg-order-value').textContent = `₹${averageOrderValue.toFixed(2)}`;
}

// Initialize date selectors
function initializeDateSelectors() {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    
    // Year selector
    const yearSelect = document.getElementById('year-select');
    if (yearSelect) {
        for (let year = currentYear - 2; year <= currentYear; year++) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            if (year === currentYear) option.selected = true;
            yearSelect.appendChild(option);
        }
    }
    
    // Month selector
    const monthSelect = document.getElementById('month-select');
    if (monthSelect) {
        const months = [
            'January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'
        ];
        months.forEach((month, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = month;
            if (index === currentMonth) option.selected = true;
            monthSelect.appendChild(option);
        });
    }
}

// Function to load sales report (called after password verification)
function loadSalesReport() {
    initializeDateSelectors();
    loadSalesData();
    
    // Add event listeners
    const yearSelect = document.getElementById('year-select');
    const monthSelect = document.getElementById('month-select');
    
    if (yearSelect) {
        yearSelect.addEventListener('change', loadSalesData);
    }
    if (monthSelect) {
        monthSelect.addEventListener('change', loadSalesData);
    }
}

// Initialize on page load (only if password section is not visible)
document.addEventListener('DOMContentLoaded', function() {
    // Check if password section exists and is visible
    const passwordSection = document.getElementById('password-section');
    if (!passwordSection || passwordSection.style.display === 'none') {
        loadSalesReport();
    }
});

