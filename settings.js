// ================================
// 🔒 Settings Page Login Protection
// ================================

// Check login on page load
document.addEventListener('DOMContentLoaded', function() {
    const settingsSection = document.getElementById('settings-content');
    const loginSection = document.getElementById('settings-login-section');

    if (settingsSection && loginSection) {
        // Hide settings until password is verified
        settingsSection.style.display = 'none';
        loginSection.style.display = 'block';
    }

    // Handle Enter key for login
    const input = document.getElementById('settings-password-input');
    if (input) {
        input.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                verifySettingsPassword();
            }
        });
    }
});

// Verify settings page password
function verifySettingsPassword() {
    const enteredPassword = document.getElementById('settings-password-input').value.trim();
    const correctMenuPassword = getMenuPassword();
    const correctAdminPassword = getAdminPassword();

    if (enteredPassword === correctMenuPassword || enteredPassword === correctAdminPassword) {
        document.getElementById('settings-login-section').style.display = 'none';
        document.getElementById('settings-content').style.display = 'block';
        document.getElementById('settings-password-input').value = '';
    } else {
        alert('Incorrect password!');
        document.getElementById('settings-password-input').value = '';
    }
}

// ================================
// ⚙️ Settings Page Functionality
// ================================

// Load restaurant settings
function loadRestaurantSettings() {
    const restaurantInfo = getRestaurantInfo();
    
    document.getElementById('restaurant-name').value = restaurantInfo.name || 'Restaurant Name';
    document.getElementById('restaurant-address').value = restaurantInfo.address || '';
    document.getElementById('restaurant-contact').value = restaurantInfo.contact || '+91 9876543210';
    document.getElementById('restaurant-upi').value = restaurantInfo.upi || 'restaurant@upi';
    document.getElementById('restaurant-tax').value = restaurantInfo.taxRate || 5;
}

// Get restaurant info
function getRestaurantInfo() {
    const info = localStorage.getItem('restaurantInfo');
    return info ? JSON.parse(info) : {};
}

// Save restaurant info
function saveRestaurantInfo() {
    const upiId = document.getElementById('restaurant-upi').value.trim();
    
    if (upiId && !upiId.includes('@')) {
        alert('Please enter a valid UPI ID (e.g., yourname@paytm)');
        return;
    }
    
    const restaurantInfo = {
        name: document.getElementById('restaurant-name').value.trim(),
        address: document.getElementById('restaurant-address').value.trim(),
        contact: document.getElementById('restaurant-contact').value.trim(),
        upi: upiId,
        taxRate: parseFloat(document.getElementById('restaurant-tax').value) || 5
    };
    
    localStorage.setItem('restaurantInfo', JSON.stringify(restaurantInfo));
    showNotification('Restaurant information saved! Payment QR codes will now use your UPI ID.');
}

// ================================
// 🔐 Admin & Menu Password Control
// ================================

// --- Menu password helpers ---
function getMenuPassword() {
    const p = localStorage.getItem('menuPassword');
    if (p) return p;
    return localStorage.getItem('password') || 'admin'; // fallback default
}

function setMenuPassword(pw) {
    localStorage.setItem('menuPassword', pw);
}

// --- Admin password helpers ---
function getAdminPassword() {
    const ap = localStorage.getItem('adminPassword');
    return ap !== null ? ap : getMenuPassword();
}

function setAdminPassword(pw) {
    localStorage.setItem('adminPassword', pw);
}

// --- Sync admin password to menu password ---
function syncAdminToMenu() {
    const menuPw = getMenuPassword();
    setAdminPassword(menuPw);
    showNotification('Admin password synced to menu password.');
}

// ================================
// 🔄 Password Change Function
// ================================
function changePassword() {
    const currentPassword = document.getElementById('current-password').value;
    const newPassword = document.getElementById('new-password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    const correctPassword = getMenuPassword();
    
    if (currentPassword !== correctPassword) {
        alert('Current password is incorrect!');
        return;
    }
    
    if (newPassword !== confirmPassword) {
        alert('New passwords do not match!');
        return;
    }
    
    if (newPassword.length < 4) {
        alert('Password must be at least 4 characters long!');
        return;
    }
    
    setMenuPassword(newPassword);
    syncAdminToMenu(); // Always keep same password for admin

    document.getElementById('password-form').reset();
    showNotification('Password changed successfully!');
}

// ================================
// 📤 Export & Clear Data
// ================================

function exportAllData() {
    const data = {
        menuItems: getMenuItems(),
        orders: getOrders(),
        restaurantInfo: getRestaurantInfo(),
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `restaurant_data_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showNotification('All data exported successfully!');
}

function clearAllData() {
    if (!confirm('Are you sure you want to clear ALL data? This cannot be undone!')) {
        return;
    }
    
    if (!confirm('This will delete all menu items, orders, and settings. Are you absolutely sure?')) {
        return;
    }
    
    localStorage.clear();
    showNotification('All data cleared! Please refresh the page.');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

// ================================
// 🔔 Notification Function
// ================================
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.classList.add('show'), 10);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
}

// ================================
// 🧾 Admin QR Code Management
// ================================
let currentQRCanvas = null;

// Check admin password for QR management
function checkAdminPassword() {
    const password = document.getElementById('admin-qr-password').value;
    const correctAdminPassword = getAdminPassword();
    const correctMenuPassword = getMenuPassword();

    if (password === correctAdminPassword || password === correctMenuPassword) {
        document.getElementById('qr-admin-section').style.display = 'none';
        document.getElementById('qr-management-section').style.display = 'block';
        document.getElementById('admin-qr-password').value = '';
    } else {
        alert('Incorrect password!');
        document.getElementById('admin-qr-password').value = '';
    }
}

// Generate admin QR code
function generateAdminQRCode() {
    const qrText = document.getElementById('qr-text').value.trim();
    const qrSize = parseInt(document.getElementById('qr-size').value) || 300;
    const qrDisplay = document.getElementById('admin-qr-display');
    const downloadBtn = document.getElementById('download-qr-btn');
    
    if (!qrText) {
        alert('Please enter QR code content!');
        return;
    }
    
    if (typeof QRCode === 'undefined') {
        alert('QR Code library not loaded. Please refresh the page.');
        return;
    }
    
    qrDisplay.innerHTML = '<p>Generating QR code...</p>';
    
    const canvas = document.createElement('canvas');
    qrDisplay.innerHTML = '';
    qrDisplay.appendChild(canvas);
    
    try {
        QRCode.toCanvas(canvas, qrText, {
            width: qrSize,
            margin: 2,
            color: { dark: '#000000', light: '#FFFFFF' },
            errorCorrectionLevel: 'M'
        }, function (error) {
            if (error) {
                qrDisplay.innerHTML = '<p style="color: red;">Error generating QR code: ' + error.message + '</p>';
                console.error('QR Code generation error:', error);
                downloadBtn.style.display = 'none';
            } else {
                currentQRCanvas = canvas;
                downloadBtn.style.display = 'inline-block';
                showNotification('QR code generated successfully!');
            }
        });
    } catch (error) {
        qrDisplay.innerHTML = '<p style="color: red;">Error: ' + error.message + '</p>';
        console.error('QR Code error:', error);
        downloadBtn.style.display = 'none';
    }
}

function downloadQRCode() {
    if (!currentQRCanvas) {
        alert('No QR code to download!');
        return;
    }
    
    try {
        const url = currentQRCanvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = url;
        link.download = `qrcode_${new Date().getTime()}.png`;
        link.click();
        showNotification('QR code downloaded!');
    } catch (error) {
        alert('Error downloading QR code: ' + error.message);
        console.error('Download error:', error);
    }
}

function handleQRCodeUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
        alert('Please upload an image file (PNG, JPG, JPEG)');
        event.target.value = '';
        return;
    }
    
    if (file.size > 2 * 1024 * 1024) {
        alert('Image size should be less than 2MB');
        event.target.value = '';
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result;
        saveQRCodeImage(imageData);
        showQRCodePreview(imageData);
        showNotification('QR code image uploaded successfully!');
    };
    
    reader.onerror = function() {
        alert('Error reading file. Please try again.');
        event.target.value = '';
    };
    
    reader.readAsDataURL(file);
}

function showQRCodePreview(imageData) {
    const previewContainer = document.getElementById('qr-code-preview-container');
    const preview = document.getElementById('qr-code-preview');
    
    if (previewContainer && preview) {
        preview.innerHTML = `<img src="${imageData}" alt="QR Code" style="max-width: 200px; max-height: 200px; border-radius: 8px;">`;
        previewContainer.style.display = 'block';
    }
}

function removeQRCodeImage() {
    if (!confirm('Are you sure you want to remove the QR code image? The system will use auto-generated QR code from UPI ID.')) {
        return;
    }
    
    localStorage.removeItem('paymentQRCode');
    
    const previewContainer = document.getElementById('qr-code-preview-container');
    const uploadInput = document.getElementById('qr-code-upload');
    
    if (previewContainer) previewContainer.style.display = 'none';
    if (uploadInput) uploadInput.value = '';
    
    showNotification('QR code image removed. System will use auto-generated QR code.');
}

function loadQRCodePreview() {
    const qrImage = getQRCodeImage();
    if (qrImage) showQRCodePreview(qrImage);
}



// ================================
// 🚀 Initialize on Page Load
// ================================
document.addEventListener('DOMContentLoaded', function() {
    loadRestaurantSettings();
    loadQRCodePreview();

    const adminPasswordInput = document.getElementById('admin-qr-password');
    if (adminPasswordInput) {
        adminPasswordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                checkAdminPassword();
            }
        });
    }
});
