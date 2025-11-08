// Main menu page functionality

let quantitySelectors = {};
let allMenuItems = [];

// Load menu items and display them
function loadMenuItems(searchTerm = '') {
    allMenuItems = getMenuItems();
    const menuContainer = document.getElementById('menu-container');
    const noResults = document.getElementById('no-results');
    
    if (!menuContainer) return;
    
    menuContainer.innerHTML = '';
    
    // Filter menu items based on search term
    let filteredItems = allMenuItems;
    if (searchTerm && searchTerm.trim() !== '') {
        const searchLower = searchTerm.toLowerCase().trim();
        filteredItems = allMenuItems.filter(item => 
            item.name.toLowerCase().includes(searchLower) ||
            (item.description && item.description.toLowerCase().includes(searchLower))
        );
    }
    
    if (filteredItems.length === 0) {
        menuContainer.style.display = 'none';
        if (noResults) {
            noResults.style.display = 'block';
            noResults.classList.add('show');
        }
    } else {
        menuContainer.style.display = 'grid';
        if (noResults) {
            noResults.style.display = 'none';
            noResults.classList.remove('show');
        }
        
        filteredItems.forEach(item => {
            const menuCard = createMenuCard(item);
            menuContainer.appendChild(menuCard);
            quantitySelectors[item.id] = 1;
        });
    }
    
    updateCartBadge();
}

// Search menu items
function searchMenuItems() {
    const searchInput = document.getElementById('search-input');
    const searchTerm = searchInput ? searchInput.value : '';
    loadMenuItems(searchTerm);
}

// Create menu card element
function createMenuCard(item) {
    const card = document.createElement('div');
    card.className = 'menu-card';
    
    card.innerHTML = `
        <div class="menu-image">
            <img src="${item.image}" alt="${item.name}" loading="lazy" onerror="this.src='https://via.placeholder.com/300x200?text=${encodeURIComponent(item.name)}'">
        </div>
        <div class="menu-info">
            <h3>${item.name}</h3>
            <p class="menu-description">${item.description || ''}</p>
            <p class="menu-price">₹${item.price}</p>
            <div class="quantity-selector">
                <button class="qty-btn" onclick="decreaseQuantity('${item.id}')">-</button>
                <span class="qty-value" id="qty-${item.id}">1</span>
                <button class="qty-btn" onclick="increaseQuantity('${item.id}')">+</button>
            </div>
            <button class="add-to-cart-btn" onclick="addItemToCart('${item.id}')">
                Add to Cart
            </button>
        </div>
    `;
    
    return card;
}

// Quantity management
function increaseQuantity(itemId) {
    if (!quantitySelectors[itemId]) {
        quantitySelectors[itemId] = 1;
    }
    quantitySelectors[itemId]++;
    updateQuantityDisplay(itemId);
}

function decreaseQuantity(itemId) {
    if (!quantitySelectors[itemId]) {
        quantitySelectors[itemId] = 1;
    }
    if (quantitySelectors[itemId] > 1) {
        quantitySelectors[itemId]--;
        updateQuantityDisplay(itemId);
    }
}

function updateQuantityDisplay(itemId) {
    const qtyElement = document.getElementById(`qty-${itemId}`);
    if (qtyElement) {
        qtyElement.textContent = quantitySelectors[itemId];
    }
}

// Add item to cart
function addItemToCart(itemId) {
    const quantity = quantitySelectors[itemId] || 1;
    const success = addToCart(itemId, quantity);
    
    if (success) {
        // Show success message
        showNotification(`${getMenuItemById(itemId).name} added to cart!`);
        updateCartBadge();
        // Reset quantity to 1
        quantitySelectors[itemId] = 1;
        updateQuantityDisplay(itemId);
    }
}

// Update cart badge
function updateCartBadge() {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        const count = getCartItemCount();
        badge.textContent = count;
        badge.style.display = count > 0 ? 'block' : 'none';
    }
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Hide and remove after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadMenuItems();
});

