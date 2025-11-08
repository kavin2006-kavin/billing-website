// Order history page functionality

let allOrders = [];

// Load orders
function loadOrders(filter = 'all') {
    allOrders = getOrders();
    const ordersContainer = document.getElementById('orders-container');
    const noOrders = document.getElementById('no-orders');
    
    if (!ordersContainer) return;
    
    // Filter orders
    let filteredOrders = allOrders;
    const now = new Date();
    
    switch(filter) {
        case 'today':
            filteredOrders = allOrders.filter(order => {
                const orderDate = new Date(order.timestamp);
                return orderDate.toDateString() === now.toDateString();
            });
            break;
        case 'week':
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            filteredOrders = allOrders.filter(order => {
                const orderDate = new Date(order.timestamp);
                return orderDate >= weekAgo;
            });
            break;
        case 'month':
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            filteredOrders = allOrders.filter(order => {
                const orderDate = new Date(order.timestamp);
                return orderDate >= monthAgo;
            });
            break;
    }
    
    // Sort by date (newest first)
    filteredOrders.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    if (filteredOrders.length === 0) {
        ordersContainer.innerHTML = '';
        if (noOrders) {
            noOrders.style.display = 'block';
        }
        return;
    }
    
    if (noOrders) {
        noOrders.style.display = 'none';
    }
    
    ordersContainer.innerHTML = '';
    
    filteredOrders.forEach(order => {
        const orderCard = createOrderCard(order);
        ordersContainer.appendChild(orderCard);
    });
}

// Create order card
function createOrderCard(order) {
    const card = document.createElement('div');
    card.className = 'order-card';
    
    let itemsHTML = '';
    order.items.forEach(item => {
        itemsHTML += `
            <div class="order-item">
                <span>${item.name} x ${item.quantity}</span>
                <span>₹${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `;
    });
    
    card.innerHTML = `
        <div class="order-header">
            <div>
                <h3>Order #${order.id.substring(0, 8)}</h3>
                <p class="order-date">${order.date} - ${new Date(order.timestamp).toLocaleTimeString()}</p>
            </div>
            <div class="order-total">
                <strong>₹${order.total.toFixed(2)}</strong>
            </div>
        </div>
        <div class="order-items">
            ${itemsHTML}
        </div>
    `;
    
    return card;
}

// Filter orders
function filterOrders() {
    const filter = document.getElementById('date-filter').value;
    loadOrders(filter);
}

// Export orders to JSON
function exportOrders() {
    const orders = getOrders();
    const dataStr = JSON.stringify(orders, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `orders_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showNotification('Orders exported successfully!');
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Update filter options
function updateFilterOptions() {
    // This function can be used to update filter dropdown if needed
}

// Initialize on page load (only if password section is not visible)
document.addEventListener('DOMContentLoaded', function() {
    // Check if password section exists and is visible
    const passwordSection = document.getElementById('password-section');
    if (!passwordSection || passwordSection.style.display === 'none') {
        loadOrders();
    }
});

