// Menu management page functionality

let editingItemId = null;

// Check password and show menu management
function checkPassword() {
    const password = document.getElementById('password-input').value;
    const correctPassword = getMenuPassword();
    
    if (password === correctPassword) {
        document.getElementById('password-section').style.display = 'none';
        document.getElementById('menu-management-section').style.display = 'block';
        loadMenuForEditing();
    } else {
        alert('Incorrect password!');
        document.getElementById('password-input').value = '';
    }
}

// Load menu items for editing
function loadMenuForEditing() {
    const menuItems = getMenuItems();
    const menuList = document.getElementById('menu-list');
    
    if (!menuList) return;
    
    menuList.innerHTML = '';
    
    if (menuItems.length === 0) {
        menuList.innerHTML = '<p>No menu items. Add your first item!</p>';
        return;
    }
    
    menuItems.forEach(item => {
        const menuItemRow = createMenuItemRow(item);
        menuList.appendChild(menuItemRow);
    });
}

// Create menu item row for editing
function createMenuItemRow(item) {
    const row = document.createElement('div');
    row.className = 'menu-item-row';
    row.id = `menu-item-${item.id}`;
    
    row.innerHTML = `
        <div class="menu-item-info">
            <img src="${item.image}" alt="${item.name}" class="menu-item-thumb">
            <div>
                <h4>${item.name}</h4>
                <p>₹${item.price}</p>
                <p class="menu-item-desc">${item.description || ''}</p>
            </div>
        </div>
        <div class="menu-item-actions">
            <button class="edit-btn" onclick="editMenuItem('${item.id}')">Edit</button>
            <button class="delete-btn" onclick="deleteMenuItem('${item.id}')">Delete</button>
        </div>
    `;
    
    return row;
}

// Show add/edit form
function showMenuItemForm(item = null) {
    editingItemId = item ? item.id : null;
    const form = document.getElementById('menu-item-form');
    const formTitle = document.getElementById('form-title');
    
    if (item) {
        formTitle.textContent = 'Edit Menu Item';
        document.getElementById('item-name').value = item.name;
        document.getElementById('item-price').value = item.price;
        document.getElementById('item-image').value = item.image;
        document.getElementById('item-description').value = item.description || '';
    } else {
        formTitle.textContent = 'Add New Menu Item';
        document.getElementById('menu-item-form').reset();
    }
    
    form.style.display = 'block';
    document.getElementById('item-name').focus();
}

// Hide form
function hideMenuItemForm() {
    document.getElementById('menu-item-form').style.display = 'none';
    editingItemId = null;
    document.getElementById('menu-item-form').reset();
}

// Save menu item (add or update)
function saveMenuItem() {
    const name = document.getElementById('item-name').value.trim();
    const price = parseFloat(document.getElementById('item-price').value);
    const image = document.getElementById('item-image').value.trim();
    const description = document.getElementById('item-description').value.trim();
    
    // Validation
    if (!name || !price || price <= 0) {
        alert('Please fill in all required fields with valid values!');
        return;
    }
    
    const menuItems = getMenuItems();
    
    if (editingItemId) {
        // Update existing item
        const index = menuItems.findIndex(item => item.id === editingItemId);
        if (index !== -1) {
            menuItems[index] = {
                ...menuItems[index],
                name: name,
                price: price,
                image: image || menuItems[index].image,
                description: description
            };
        }
    } else {
        // Add new item
        const newItem = {
            id: Date.now().toString(),
            name: name,
            price: price,
            image: image || 'https://via.placeholder.com/300x200?text=' + encodeURIComponent(name),
            description: description
        };
        menuItems.push(newItem);
    }
    
    saveMenuItems(menuItems);
    loadMenuForEditing();
    hideMenuItemForm();
    showNotification(editingItemId ? 'Menu item updated!' : 'Menu item added!');
}

// Edit menu item
function editMenuItem(itemId) {
    const menuItems = getMenuItems();
    const item = menuItems.find(i => i.id === itemId);
    
    if (item) {
        showMenuItemForm(item);
    }
}

// Delete menu item
function deleteMenuItem(itemId) {
    if (confirm('Are you sure you want to delete this menu item?')) {
        const menuItems = getMenuItems();
        const filteredItems = menuItems.filter(item => item.id !== itemId);
        saveMenuItems(filteredItems);
        loadMenuForEditing();
        showNotification('Menu item deleted!');
    }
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

// Handle Enter key in password input
document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('password-input');
    if (passwordInput) {
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                checkPassword();
            }
        });
    }
});














