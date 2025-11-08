// localStorage utilities for restaurant billing system

// QR Code Image Management
function getQRCodeImage() {
    const qrImage = localStorage.getItem('paymentQRCode');
    return qrImage || null;
}

function saveQRCodeImage(imageData) {
    localStorage.setItem('paymentQRCode', imageData);
}

function removeQRCodeImage() {
    localStorage.removeItem('paymentQRCode');
}

// Menu Items Management
function getMenuItems() {
    const items = localStorage.getItem('menuItems');
    return items ? JSON.parse(items) : [];
}

function saveMenuItems(items) {
    localStorage.setItem('menuItems', JSON.stringify(items));
}

function getMenuItemById(id) {
    const items = getMenuItems();
    return items.find(item => item.id === id);
}

// Cart Management
function getCart() {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function clearCart() {
    localStorage.removeItem('cart');
}

function addToCart(itemId, quantity = 1) {
    const menuItems = getMenuItems();
    const item = menuItems.find(i => i.id === itemId);
    
    if (!item) return false;
    
    const cart = getCart();
    const existingItem = cart.find(c => c.itemId === itemId);
    
    if (existingItem) {
        existingItem.quantity += quantity;
    } else {
        cart.push({
            itemId: item.id,
            name: item.name,
            price: item.price,
            quantity: quantity
        });
    }
    
    saveCart(cart);
    return true;
}

function updateCartItemQuantity(itemId, quantity) {
    const cart = getCart();
    const item = cart.find(c => c.itemId === itemId);
    
    if (item) {
        if (quantity <= 0) {
            removeCartItem(itemId);
        } else {
            item.quantity = quantity;
            saveCart(cart);
        }
        return true;
    }
    return false;
}

function removeCartItem(itemId) {
    const cart = getCart();
    const filteredCart = cart.filter(c => c.itemId !== itemId);
    saveCart(filteredCart);
}

function getCartItemCount() {
    const cart = getCart();
    return cart.reduce((total, item) => total + item.quantity, 0);
}

// Orders Management
function getOrders() {
    const orders = localStorage.getItem('orders');
    return orders ? JSON.parse(orders) : [];
}

function saveOrders(orders) {
    localStorage.setItem('orders', JSON.stringify(orders));
}

function addOrder(cart, total) {
    const orders = getOrders();
    const newOrder = {
        id: Date.now().toString(),
        items: JSON.parse(JSON.stringify(cart)), // Deep copy
        total: total,
        date: new Date().toLocaleDateString(),
        timestamp: new Date().toISOString()
    };
    orders.push(newOrder);
    saveOrders(orders);
    return newOrder;
}

function getOrdersByDateRange(startDate, endDate) {
    const orders = getOrders();
    return orders.filter(order => {
        const orderDate = new Date(order.timestamp);
        return orderDate >= startDate && orderDate <= endDate;
    });
}

function getOrdersByMonth(year, month) {
    const orders = getOrders();
    return orders.filter(order => {
        const orderDate = new Date(order.timestamp);
        return orderDate.getFullYear() === year && orderDate.getMonth() === month;
    });
}

// Menu Password Management
function getMenuPassword() {
    return localStorage.getItem('menuPassword') || 'admin123'; // Default password
}

function setMenuPassword(password) {
    localStorage.setItem('menuPassword', password);
}

// Initialize default menu items if not exists
function initializeDefaultMenu() {
    const existingItems = getMenuItems();
    if (existingItems.length === 0) {
        const defaultItems = [
            {
                id: '1',
                name: 'Idly',
                price: 30,
                image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=600&h=400&fit=crop',
                description: 'Soft steamed rice cakes served with sambar and chutney'
            },
            {
                id: '2',
                name: 'Dosa',
                price: 50,
                image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600&h=400&fit=crop',
                description: 'Crispy golden rice crepe with potato masala filling'
            },
            {
                id: '3',
                name: 'Poori',
                price: 40,
                image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&h=400&fit=crop',
                description: 'Fluffy deep-fried bread served with curry'
            },
            {
                id: '4',
                name: 'Vada',
                price: 35,
                image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=600&h=400&fit=crop',
                description: 'Crispy savory lentil donut with coconut chutney'
            },
            {
                id: '5',
                name: 'Coffee',
                price: 25,
                image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&h=400&fit=crop',
                description: 'Rich South Indian filter coffee'
            },
            {
                id: '6',
                name: 'Tea',
                price: 20,
                image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=400&fit=crop',
                description: 'Aromatic masala chai with spices'
            }
        ];
        saveMenuItems(defaultItems);
    }
}

// Initialize on load
if (typeof window !== 'undefined') {
    initializeDefaultMenu();
}

