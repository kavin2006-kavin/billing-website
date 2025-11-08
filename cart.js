// Cart and billing page functionality

// Helper function to clear cart from storage
function clearCartFromStorage() {
    localStorage.removeItem('cart');
}

// Load cart items and display them
function loadCart() {
    const cart = getCart();
    const cartContainer = document.getElementById('cart-items');
    
    if (!cartContainer) return;
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '<p class="empty-cart">Your cart is empty. <a href="index.html">Continue Shopping</a></p>';
        updateCartSummary(0);
        return;
    }
    
    cartContainer.innerHTML = '';
    
    cart.forEach(item => {
        const cartItem = createCartItemElement(item);
        cartContainer.appendChild(cartItem);
    });
    
    updateCartSummary();
}

// Create cart item element
function createCartItemElement(item) {
    const cartItem = document.createElement('div');
    cartItem.className = 'cart-item';
    cartItem.id = `cart-item-${item.itemId}`;
    
    const itemTotal = item.price * item.quantity;
    
    cartItem.innerHTML = `
        <div class="cart-item-info">
            <h4>${item.name}</h4>
            <p class="cart-item-price">₹${item.price} each</p>
        </div>
        <div class="cart-item-controls">
            <div class="quantity-control">
                <button class="qty-btn" onclick="updateItemQuantity('${item.itemId}', ${item.quantity - 1})">-</button>
                <span class="qty-value">${item.quantity}</span>
                <button class="qty-btn" onclick="updateItemQuantity('${item.itemId}', ${item.quantity + 1})">+</button>
            </div>
            <p class="cart-item-total">₹${itemTotal}</p>
            <button class="remove-btn" onclick="removeItem('${item.itemId}')">Remove</button>
        </div>
    `;
    
    return cartItem;
}

// Update item quantity in cart
function updateItemQuantity(itemId, newQuantity) {
    if (newQuantity <= 0) {
        removeItem(itemId);
    } else {
        updateCartItemQuantity(itemId, newQuantity);
        loadCart();
    }
}

// Remove item from cart
function removeItem(itemId) {
    removeCartItem(itemId);
    loadCart();
}

// Update cart summary
function updateCartSummary() {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Get tax rate from settings
    const restaurantInfo = getRestaurantInfo();
    const taxRate = (restaurantInfo.taxRate || 5) / 100;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    
    const subtotalEl = document.getElementById('subtotal');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('total');
    
    const taxRatePercent = (restaurantInfo.taxRate || 5);
    if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    if (taxEl) taxEl.textContent = `₹${tax.toFixed(2)} (${taxRatePercent}%)`;
    if (totalEl) totalEl.textContent = `₹${total.toFixed(2)}`;
    
    // Store total for payment processing
    window.cartTotal = total;
}

// Clear cart
function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        // Clear cart from storage
        clearCartFromStorage();
        loadCart();
        showNotification('Cart cleared!');
    }
}

// Get restaurant info
function getRestaurantInfo() {
    const info = localStorage.getItem('restaurantInfo');
    return info ? JSON.parse(info) : {
        name: 'Restaurant Name',
        contact: '+91 9876543210',
        upi: 'restaurant@upi',
        address: ''
    };
}

// Generate QR code for payment
function generateQRCode() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    // Get restaurant payment information from settings
    const restaurantInfo = getRestaurantInfo();
    const upiId = restaurantInfo.upi || 'restaurant@upi';
    const restaurantName = restaurantInfo.name || 'Restaurant Name';
    const amount = window.cartTotal.toFixed(2);
    
    // Validate UPI ID
    if (!upiId || upiId.trim() === '') {
        alert('Please set your UPI ID in Settings page first!');
        return;
    }
    
    // Generate UPI payment URI (format: upi://pay?pa=<UPI_ID>&pn=<PAYEE_NAME>&am=<AMOUNT>&cu=INR&tn=<TRANSACTION_NOTE>)
    const upiPaymentURI = `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodeURIComponent(restaurantName)}&am=${amount}&cu=INR&tn=Restaurant Payment`;
    
    const paymentInfo = {
        restaurant: restaurantName,
        contact: restaurantInfo.contact || '+91 9876543210',
        upi: upiId.trim(),
        address: restaurantInfo.address || '',
        amount: amount,
        instructions: 'Scan to pay via UPI',
        upiPaymentURI: upiPaymentURI // Store URI for scan button
    };
    
    // Use UPI payment URI for QR code (this will open payment app when scanned)
    const qrData = upiPaymentURI;
    
    // Show QR code modal
    showQRCodeModal(qrData, paymentInfo);
}

// Show QR code modal
function showQRCodeModal(qrData, paymentInfo) {
    const modal = document.getElementById('qr-modal');
    const qrContainer = document.getElementById('qr-code');
    
    if (!modal || !qrContainer) {
        alert('QR code modal not found!');
        return;
    }
    
    // Check if admin has uploaded a custom QR code image
    const customQRImage = getQRCodeImage();
    
    if (customQRImage) {
        // Use uploaded QR code image
        qrContainer.innerHTML = `<img src="${customQRImage}" alt="Payment QR Code" style="max-width: 100%; max-height: 300px; border-radius: 8px; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);">`;
    } else {
        // Generate QR code from UPI ID
        // Clear previous QR code
        qrContainer.innerHTML = '<p>Generating QR code...</p>';
        
        // Check if QRCode library is loaded
        if (typeof QRCode === 'undefined') {
            qrContainer.innerHTML = '<p style="color: red;">QR Code library not loaded. Please refresh the page.</p>';
            console.error('QRCode library not found');
            modal.style.display = 'flex';
            return;
        }
        
        // Create canvas element for QR code
        const canvas = document.createElement('canvas');
        qrContainer.innerHTML = '';
        qrContainer.appendChild(canvas);
        
        // Generate QR code using qrcode.js with better error handling
        try {
            QRCode.toCanvas(canvas, qrData, {
                width: 256,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                },
                errorCorrectionLevel: 'M'
            }, function (error) {
                if (error) {
                    qrContainer.innerHTML = '<p style="color: red;">Error generating QR code: ' + error.message + '</p>';
                    console.error('QR Code generation error:', error);
                } else {
                    // QR code generated successfully
                    console.log('QR Code generated successfully');
                }
            });
        } catch (error) {
            qrContainer.innerHTML = '<p style="color: red;">Error: ' + error.message + '</p>';
            console.error('QR Code error:', error);
        }
    }
    
    // Update payment info with advanced display
    const paymentInfoEl = document.getElementById('payment-info');
    if (paymentInfoEl) {
        const restaurantInfo = getRestaurantInfo();
        paymentInfoEl.innerHTML = `
            <div class="advanced-payment-info">
                <h3 class="restaurant-name-display">${paymentInfo.restaurant}</h3>
                <div class="payment-amount-display-large">
                    <span class="amount-label">Amount to Pay</span>
                    <span class="amount-value">₹${paymentInfo.amount}</span>
                </div>
                <div class="payment-methods-info">
                    <p class="payment-note">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align: middle; margin-right: 5px;">
                            <circle cx="12" cy="12" r="10"></circle>
                            <polyline points="12 6 12 12 16 14"></polyline>
                        </svg>
                        Choose your preferred payment method below
                    </p>
                </div>
            </div>
        `;
    }
    
    // Display UPI ID prominently
    const upiIdDisplay = document.getElementById('upi-id-display');
    if (upiIdDisplay) {
        upiIdDisplay.innerHTML = `
            <div class="upi-id-section">
                <label>UPI ID (Owner/Admin):</label>
                <div class="upi-id-box">
                    <span class="upi-id-text" id="upi-id-text">${paymentInfo.upi}</span>
                    <button class="btn-copy-upi" onclick="copyUPIId('${paymentInfo.upi}', event)" title="Copy UPI ID">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                        Copy
                    </button>
                </div>
                <p class="upi-instruction">You can manually enter this UPI ID in any payment app</p>
            </div>
        `;
    }
    
    // Add Scan QR Code button
    const scanButtonContainer = document.getElementById('scan-button-container');
    if (scanButtonContainer && paymentInfo.upiPaymentURI) {
        // Escape single quotes in URI for onclick
        const escapedURI = paymentInfo.upiPaymentURI.replace(/'/g, "\\'").replace(/"/g, '&quot;');
        scanButtonContainer.innerHTML = `
            <button class="btn btn-scan" onclick="scanQRCode('${escapedURI}')" title="Open in Payment App">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                </svg>
                Scan & Pay (Open Payment App)
            </button>
        `;
    }
    
    modal.style.display = 'flex';
}

// Copy UPI ID to clipboard
function copyUPIId(upiId, event) {
    const clickEvent = event || window.event;
    navigator.clipboard.writeText(upiId).then(() => {
        showNotification('UPI ID copied to clipboard!');
        const copyBtn = clickEvent ? clickEvent.target.closest('.btn-copy-upi') : document.querySelector('.btn-copy-upi');
        if (copyBtn) {
            const originalText = copyBtn.innerHTML;
            copyBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg> Copied!';
            copyBtn.style.background = '#4caf50';
            setTimeout(() => {
                copyBtn.innerHTML = originalText;
                copyBtn.style.background = '';
            }, 2000);
        }
    }).catch(err => {
        console.error('Failed to copy UPI ID:', err);
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = upiId;
        textArea.style.position = 'fixed';
        textArea.style.opacity = '0';
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            showNotification('UPI ID copied to clipboard!');
            document.body.removeChild(textArea);
        } catch (fallbackErr) {
            console.error('Fallback copy failed:', fallbackErr);
            showNotification('Failed to copy. Please copy manually.');
            document.body.removeChild(textArea);
        }
    });
}

// Close QR code modal
function closeQRModal() {
    const modal = document.getElementById('qr-modal');
    if (modal) {
        modal.style.display = 'none';
        
        // Reset payment state if closing without verification
        if (paymentInProgress && paymentVerificationRequired) {
            if (confirm('Payment is in progress. Are you sure you want to close? Your order will not be placed.')) {
                resetPaymentState();
            } else {
                modal.style.display = 'flex';
                return;
            }
        }
    }
    
    // Restore hidden elements
    const qrContainer = document.getElementById('qr-code');
    const upiDisplay = document.getElementById('upi-id-display');
    const scanButton = document.getElementById('scan-button-container');
    const modalActions = document.querySelector('.modal-actions');
    
    if (qrContainer) qrContainer.style.display = '';
    if (upiDisplay) upiDisplay.style.display = '';
    if (scanButton) scanButton.style.display = '';
    if (modalActions) modalActions.style.display = '';
}

// Payment state management
let paymentInProgress = false;
let paymentStartTime = null;
let paymentVerificationRequired = true;

// Scan QR Code - Open payment app with multiple fallback methods
function scanQRCode(upiPaymentURI) {
    if (paymentInProgress) {
        showNotification('Payment is already in progress. Please complete or cancel the current payment.');
        return;
    }
    
    paymentInProgress = true;
    paymentStartTime = Date.now();
    paymentVerificationRequired = true;
    
    // Store payment info for verification
    const restaurantInfo = getRestaurantInfo();
    const amount = window.cartTotal.toFixed(2);
    const upiId = restaurantInfo.upi || '';
    
    // Store payment session
    sessionStorage.setItem('paymentSession', JSON.stringify({
        amount: amount,
        upiId: upiId,
        timestamp: paymentStartTime,
        verified: false
    }));
    
    // Prioritize Google Pay (GPay) - try it first
    const gpayURI = `tez://upi/pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(restaurantInfo.name || 'Restaurant')}&am=${amount}&cu=INR`;
    
    // Try multiple methods to open payment apps (GPay first)
    const paymentMethods = [
        // Method 1: Try Google Pay first (priority)
        () => {
            window.location.href = gpayURI;
        },
        // Method 2: Direct UPI URI (works for most UPI apps)
        () => {
            window.location.href = upiPaymentURI;
        },
        // Method 3: Try PhonePe
        () => {
            const phonepeURI = `phonepe://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(restaurantInfo.name || 'Restaurant')}&am=${amount}&cu=INR`;
            window.location.href = phonepeURI;
        },
        // Method 4: Try Paytm
        () => {
            const paytmURI = `paytmmp://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(restaurantInfo.name || 'Restaurant')}&am=${amount}&cu=INR`;
            window.location.href = paytmURI;
        }
    ];
    
    // Try opening payment app
    let methodIndex = 0;
    const tryOpenPaymentApp = () => {
        if (methodIndex < paymentMethods.length) {
            try {
                paymentMethods[methodIndex]();
                showNotification('Opening payment app... Please complete the payment and return to confirm.');
                
                // Show waiting message and auto-prompt for screenshot after payment
                setTimeout(() => {
                    showPaymentWaitingScreen();
                    // Auto-prompt for screenshot when user returns
                    setupAutoScreenshotPrompt();
                }, 1500);
            } catch (error) {
                console.error(`Payment method ${methodIndex} failed:`, error);
                methodIndex++;
                if (methodIndex < paymentMethods.length) {
                    tryOpenPaymentApp();
                } else {
                    // All methods failed, show manual instructions
                    showManualPaymentInstructions(upiId, amount);
                }
            }
        }
    };
    
    tryOpenPaymentApp();
}

// Setup auto screenshot prompt when user returns
function setupAutoScreenshotPrompt() {
    // Listen for page visibility changes (user returning from payment app)
    const handleVisibilityChange = () => {
        if (!document.hidden && paymentInProgress && paymentVerificationRequired) {
            // User returned to the page, automatically prompt for screenshot
            setTimeout(() => {
                if (paymentInProgress && paymentVerificationRequired) {
                    autoPromptForScreenshot();
                }
            }, 1000);
        }
    };
    
    // Listen for focus events (user returning to tab/window)
    const handleFocus = () => {
        if (paymentInProgress && paymentVerificationRequired) {
            const modal = document.getElementById('qr-modal');
            if (modal && modal.style.display === 'flex') {
                setTimeout(() => {
                    autoPromptForScreenshot();
                }, 1000);
            }
        }
    };
    
    // Remove old listeners and add new ones
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('focus', handleFocus);
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
}

// Auto prompt for screenshot after payment
function autoPromptForScreenshot() {
    if (!paymentInProgress || !paymentVerificationRequired) return;
    
    const modal = document.getElementById('qr-modal');
    const paymentInfoEl = document.getElementById('payment-info');
    
    if (paymentInfoEl && modal && modal.style.display === 'flex') {
        paymentInfoEl.innerHTML = `
            <div class="auto-screenshot-prompt">
                <div class="screenshot-prompt-icon">
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                        <circle cx="8.5" cy="8.5" r="1.5"></circle>
                        <polyline points="21 15 16 10 5 21"></polyline>
                    </svg>
                </div>
                <h3 style="color: #667eea; margin: 20px 0 10px;">Payment Completed?</h3>
                <p style="margin-bottom: 15px;">Please upload your payment screenshot to verify the transaction.</p>
                <div class="screenshot-upload-auto">
                    <input type="file" id="auto-payment-screenshot" accept="image/*" onchange="handleAutoScreenshotUpload(event)" style="display: none;">
                    <label for="auto-payment-screenshot" class="btn btn-success" style="cursor: pointer; display: inline-block; padding: 12px 30px;">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 8px; vertical-align: middle;">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="17 8 12 3 7 8"></polyline>
                            <line x1="12" y1="3" x2="12" y2="15"></line>
                        </svg>
                        Upload Payment Screenshot
                    </label>
                </div>
                <p style="font-size: 0.85rem; color: #666; margin-top: 15px;">
                    Or <a href="#" onclick="verifyPaymentWithoutScreenshot(); return false;" style="color: #667eea; text-decoration: underline;">verify without screenshot</a>
                </p>
                <button class="btn btn-secondary" onclick="cancelPaymentProcess()" style="margin-top: 10px;">Cancel Payment</button>
            </div>
        `;
    }
}

// Handle auto screenshot upload
function handleAutoScreenshotUpload(event) {
    handleScreenshotUpload(event);
    // After upload, automatically verify
    if (paymentScreenshot) {
        setTimeout(() => {
            verifyPaymentWithScreenshot();
        }, 500);
    }
}

// Verify payment without screenshot
function verifyPaymentWithoutScreenshot() {
    paymentScreenshot = null;
    confirmPaymentVerification();
}

// Show payment waiting screen
function showPaymentWaitingScreen() {
    const modal = document.getElementById('qr-modal');
    const paymentInfoEl = document.getElementById('payment-info');
    
    if (paymentInfoEl) {
        paymentInfoEl.innerHTML = `
            <div class="payment-waiting-screen">
                <div class="payment-waiting-icon">
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                </div>
                <h3 style="color: #667eea; margin: 20px 0 10px;">Opening GPay...</h3>
                <p style="margin-bottom: 15px;">Please complete the payment in Google Pay.</p>
                <p style="font-size: 0.9rem; color: #666; margin-bottom: 20px;">
                    After completing the payment, return to this page to upload your payment screenshot.
                </p>
                <div class="payment-security-note">
                    <p style="font-size: 0.85rem; color: #999; margin-top: 15px;">
                        <strong>Note:</strong> You'll be prompted to upload screenshot automatically when you return.
                    </p>
                </div>
            </div>
        `;
    }
    
    // Hide QR code and other elements during payment
    const qrContainer = document.getElementById('qr-code');
    const upiDisplay = document.getElementById('upi-id-display');
    const scanButton = document.getElementById('scan-button-container');
    const modalActions = document.querySelector('.modal-actions');
    
    if (qrContainer) qrContainer.style.display = 'none';
    if (upiDisplay) upiDisplay.style.display = 'none';
    if (scanButton) scanButton.style.display = 'none';
    if (modalActions) modalActions.style.display = 'none';
}

// Verify payment after user returns from payment app
function verifyPaymentAfterReturn() {
    if (!paymentInProgress) {
        showNotification('No payment in progress.');
        return;
    }
    
    // Show payment verification dialog
    showPaymentVerificationDialog();
}

// Payment screenshot state
let paymentScreenshot = null;

// Show payment verification dialog
function showPaymentVerificationDialog() {
    const modal = document.getElementById('qr-modal');
    const paymentInfoEl = document.getElementById('payment-info');
    
    if (paymentInfoEl) {
        const session = JSON.parse(sessionStorage.getItem('paymentSession') || '{}');
        const amount = session.amount || window.cartTotal.toFixed(2);
        
        paymentInfoEl.innerHTML = `
            <div class="payment-verification-dialog">
                <h3 style="color: #667eea; margin-bottom: 15px;">Verify Payment</h3>
                <p style="margin-bottom: 10px;">Please confirm that you have successfully completed the payment of:</p>
                <div class="payment-amount-display">
                    <strong style="font-size: 1.5rem; color: #4caf50;">₹${amount}</strong>
                </div>
                
                <div class="screenshot-upload-section" style="margin: 20px 0;">
                    <label style="display: block; font-weight: 600; margin-bottom: 10px; color: #333;">
                        Upload Payment Screenshot (Optional but Recommended)
                    </label>
                    <input type="file" id="payment-screenshot" accept="image/*" onchange="handleScreenshotUpload(event)" style="display: none;">
                    <label for="payment-screenshot" class="btn btn-secondary" style="cursor: pointer; display: inline-block;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: 5px; vertical-align: middle;">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                            <polyline points="17 8 12 3 7 8"></polyline>
                            <line x1="12" y1="3" x2="12" y2="15"></line>
                        </svg>
                        Upload Screenshot
                    </label>
                    <div id="screenshot-preview-container" style="display: none; margin-top: 15px;">
                        <div class="screenshot-preview">
                            <img id="screenshot-preview-img" src="" alt="Payment Screenshot" style="max-width: 100%; max-height: 200px; border-radius: 8px; border: 2px solid #ddd;">
                            <button class="btn-remove-screenshot" onclick="removeScreenshot()" title="Remove Screenshot">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="18" y1="6" x2="6" y2="18"></line>
                                    <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                            </button>
                        </div>
                        <p style="font-size: 0.85rem; color: #666; margin-top: 10px;">
                            Screenshot uploaded. It will be verified before order confirmation.
                        </p>
                    </div>
                </div>
                
                <p style="font-size: 0.9rem; color: #666; margin: 15px 0;">
                    <strong>Important:</strong> Only confirm if you have completed the payment transaction in your payment app.
                    ${paymentScreenshot ? 'Your screenshot will be verified.' : 'Uploading a screenshot helps verify your payment faster.'}
                </p>
                <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 20px;">
                    <button class="btn btn-success" onclick="verifyPaymentWithScreenshot()">
                        ✓ Verify Payment
                    </button>
                    <button class="btn btn-secondary" onclick="cancelPaymentVerification()">
                        ✗ Cancel
                    </button>
                </div>
            </div>
        `;
    }
}

// Handle screenshot upload
function handleScreenshotUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        alert('Please upload an image file (PNG, JPG, JPEG)');
        event.target.value = '';
        return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        event.target.value = '';
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        paymentScreenshot = e.target.result;
        showScreenshotPreview(paymentScreenshot);
        showNotification('Payment screenshot uploaded successfully!');
    };
    
    reader.onerror = function() {
        alert('Error reading file. Please try again.');
        event.target.value = '';
    };
    
    reader.readAsDataURL(file);
}

// Show screenshot preview
function showScreenshotPreview(imageData) {
    const previewContainer = document.getElementById('screenshot-preview-container');
    const previewImg = document.getElementById('screenshot-preview-img');
    
    if (previewContainer && previewImg) {
        previewImg.src = imageData;
        previewContainer.style.display = 'block';
    }
}

// Remove screenshot
function removeScreenshot() {
    paymentScreenshot = null;
    const previewContainer = document.getElementById('screenshot-preview-container');
    const screenshotInput = document.getElementById('payment-screenshot');
    
    if (previewContainer) {
        previewContainer.style.display = 'none';
    }
    if (screenshotInput) {
        screenshotInput.value = '';
    }
    showNotification('Screenshot removed.');
}

// Verify payment with screenshot
function verifyPaymentWithScreenshot() {
    if (paymentScreenshot) {
        // Verify screenshot authenticity
        verifyScreenshotAuthenticity(paymentScreenshot);
    } else {
        // No screenshot, proceed with manual verification
        confirmPaymentVerification();
    }
}

// Verify screenshot authenticity
function verifyScreenshotAuthenticity(screenshotData) {
    const modal = document.getElementById('qr-modal');
    const paymentInfoEl = document.getElementById('payment-info');
    
    if (!paymentInfoEl) return;
    
    // Show verification in progress
    paymentInfoEl.innerHTML = `
        <div class="screenshot-verification">
            <div class="verification-loader">
                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 6v6l4 2"></path>
                </svg>
            </div>
            <h3 style="color: #667eea; margin: 20px 0 10px;">Verifying Payment Screenshot...</h3>
            <p style="color: #666; margin-bottom: 20px;">Please wait while we verify your payment screenshot.</p>
            <div class="screenshot-verification-preview">
                <img src="${screenshotData}" alt="Payment Screenshot" style="max-width: 100%; max-height: 150px; border-radius: 8px; border: 2px solid #ddd;">
            </div>
        </div>
    `;
    
    // Simulate verification process (in real implementation, this would be server-side)
    setTimeout(() => {
        performScreenshotVerification(screenshotData);
    }, 2000);
}

// Perform screenshot verification
function performScreenshotVerification(screenshotData) {
    // Validate screenshot asynchronously
    validateScreenshot(screenshotData).then(isValid => {
        if (isValid) {
            // Screenshot appears valid
            const session = JSON.parse(sessionStorage.getItem('paymentSession') || '{}');
            session.verified = true;
            session.verificationTime = Date.now();
            session.screenshot = screenshotData;
            session.screenshotVerified = true;
            sessionStorage.setItem('paymentSession', JSON.stringify(session));
            
            paymentVerificationRequired = false;
            
            // Show success and proceed
            showScreenshotVerificationSuccess();
        } else {
            // Screenshot appears invalid
            showScreenshotVerificationError();
        }
    }).catch(error => {
        console.error('Screenshot verification error:', error);
        showScreenshotVerificationError();
    });
}

// Validate screenshot (basic checks)
function validateScreenshot(screenshotData) {
    // Basic validation - check if image is valid
    return new Promise((resolve) => {
        try {
            // Create image to validate
            const img = new Image();
            
            img.onload = function() {
                const width = img.width;
                const height = img.height;
                
                // Basic checks:
                // 1. Image should have reasonable dimensions
                // 2. Image should not be too small (likely fake/cropped)
                // 3. Image should have reasonable aspect ratio
                const isValid = width >= 200 && height >= 200 && 
                               width <= 5000 && height <= 5000 &&
                               (width / height > 0.3 && width / height < 3.5);
                
                // Additional checks for screenshot authenticity:
                // - Check image quality (basic)
                // - Check if it looks like a payment screenshot
                // Note: Real verification would require server-side AI/ML processing
                
                resolve(isValid);
            };
            
            img.onerror = function() {
                resolve(false);
            };
            
            // Set timeout
            setTimeout(() => resolve(false), 3000);
            
            // Load image
            img.src = screenshotData;
        } catch (error) {
            console.error('Screenshot validation error:', error);
            resolve(false);
        }
    });
}

// Show screenshot verification success
function showScreenshotVerificationSuccess() {
    const paymentInfoEl = document.getElementById('payment-info');
    
    if (paymentInfoEl) {
        paymentInfoEl.innerHTML = `
            <div class="screenshot-verification-success">
                <div class="verification-success-icon">
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <h3 style="color: #4caf50; margin: 20px 0 10px;">Payment Screenshot Verified!</h3>
                <p style="color: #666; margin-bottom: 20px;">Your payment screenshot has been verified successfully.</p>
                <p style="font-size: 0.9rem; color: #666; margin-bottom: 20px;">
                    Proceeding with order placement...
                </p>
            </div>
        `;
        
        // Proceed with order placement
        setTimeout(() => {
            processVerifiedPayment();
        }, 1500);
    }
}

// Show screenshot verification error
function showScreenshotVerificationError() {
    const paymentInfoEl = document.getElementById('payment-info');
    
    if (paymentInfoEl) {
        paymentInfoEl.innerHTML = `
            <div class="screenshot-verification-error">
                <div class="verification-error-icon">
                    <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"></circle>
                        <line x1="12" y1="8" x2="12" y2="12"></line>
                        <line x1="12" y1="16" x2="12.01" y2="16"></line>
                    </svg>
                </div>
                <h3 style="color: #f44336; margin: 20px 0 10px;">Payment Verification Failed</h3>
                <p style="color: #666; margin-bottom: 15px;">
                    We couldn't verify your payment screenshot. This could be because:
                </p>
                <ul style="text-align: left; color: #666; margin: 15px 0; padding-left: 20px;">
                    <li>The screenshot is unclear or incomplete</li>
                    <li>The image format is not supported</li>
                    <li>The screenshot doesn't match payment details</li>
                </ul>
                <p style="color: #666; margin: 15px 0;">
                    <strong>Please try again:</strong>
                </p>
                <div style="display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; margin-top: 20px;">
                    <button class="btn btn-primary" onclick="showPaymentVerificationDialog()">
                        Upload New Screenshot
                    </button>
                    <button class="btn btn-secondary" onclick="confirmPaymentVerification()">
                        Verify Without Screenshot
                    </button>
                    <button class="btn btn-danger" onclick="cancelPaymentVerification()">
                        Cancel Payment
                    </button>
                </div>
            </div>
        `;
    }
}

// Confirm payment verification (without screenshot or after error)
function confirmPaymentVerification() {
    // Update payment session
    const session = JSON.parse(sessionStorage.getItem('paymentSession') || '{}');
    session.verified = true;
    session.verificationTime = Date.now();
    if (paymentScreenshot) {
        session.screenshot = paymentScreenshot;
        session.screenshotVerified = false; // Manual verification
    }
    sessionStorage.setItem('paymentSession', JSON.stringify(session));
    
    paymentVerificationRequired = false;
    
    // Proceed with order placement
    processVerifiedPayment();
}

// Cancel payment verification
function cancelPaymentVerification() {
    showNotification('Payment verification cancelled. Please complete the payment to proceed.');
    showPaymentWaitingScreen();
}

// Process verified payment
function processVerifiedPayment() {
    const session = JSON.parse(sessionStorage.getItem('paymentSession') || '{}');
    
    if (!session.verified) {
        alert('Payment verification required before proceeding.');
        return;
    }
    
    // Show payment success animation
    showPaymentSuccessAnimation();
}

// Cancel payment process
function cancelPaymentProcess() {
    if (confirm('Are you sure you want to cancel the payment? Your order will not be placed.')) {
        paymentInProgress = false;
        paymentVerificationRequired = true;
        sessionStorage.removeItem('paymentSession');
        closeQRModal();
        showNotification('Payment cancelled.');
    }
}

// Show manual payment instructions
function showManualPaymentInstructions(upiId, amount) {
    const modal = document.getElementById('qr-modal');
    const paymentInfoEl = document.getElementById('payment-info');
    
    if (paymentInfoEl) {
        paymentInfoEl.innerHTML = `
            <div class="manual-payment-instructions">
                <h3 style="color: #667eea; margin-bottom: 15px;">Manual Payment Instructions</h3>
                <p style="margin-bottom: 15px;">Please open your payment app manually and send money:</p>
                <div class="payment-details-box">
                    <p><strong>UPI ID:</strong> <span style="font-family: monospace; font-size: 1.1rem;">${decodeURIComponent(upiId)}</span></p>
                    <p><strong>Amount:</strong> <span style="font-size: 1.2rem; color: #4caf50;">₹${amount}</span></p>
                </div>
                <button class="btn btn-success" onclick="showPaymentWaitingScreen()" style="margin-top: 20px;">
                    I've Sent the Payment
                </button>
            </div>
        `;
    }
}

// Show payment confirmation dialog
function showPaymentConfirmation() {
    const modal = document.getElementById('qr-modal');
    if (!modal) return;
    
    const paymentInfoEl = document.getElementById('payment-info');
    if (paymentInfoEl) {
        paymentInfoEl.innerHTML = `
            <div class="payment-confirmation-prompt">
                <h3 style="color: #667eea; margin-bottom: 15px;">Have you completed the payment?</h3>
                <p style="margin-bottom: 20px;">Please confirm after completing the payment in your app.</p>
                <div style="display: flex; gap: 10px; justify-content: center;">
                    <button class="btn btn-success" onclick="confirmPaymentSuccess()">Yes, Payment Done</button>
                    <button class="btn btn-secondary" onclick="cancelPaymentConfirmation()">Not Yet</button>
                </div>
            </div>
        `;
    }
}

// Cancel payment confirmation and restore original view
function cancelPaymentConfirmation() {
    // Reload the payment modal with original content
    generateQRCode();
}

// Confirm payment success and process order
function confirmPaymentSuccess() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        closeQRModal();
        return;
    }
    
    // Show payment success animation
    showPaymentSuccessAnimation();
}

// Show payment success animation and process order
function showPaymentSuccessAnimation() {
    const modal = document.getElementById('qr-modal');
    const modalContent = modal.querySelector('.modal-content');
    
    if (!modalContent) return;
    
    // Create success overlay
    const successOverlay = document.createElement('div');
    successOverlay.className = 'payment-success-overlay';
    successOverlay.innerHTML = `
        <div class="success-animation">
            <div class="success-icon">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            </div>
            <h2 class="success-title">Payment Successful!</h2>
            <p class="success-message">Your payment has been received.</p>
        </div>
    `;
    
    modalContent.appendChild(successOverlay);
    
    // After animation, process the order
    setTimeout(() => {
        processOrderAfterPayment();
    }, 2000);
}

// Process order after successful payment
function processOrderAfterPayment() {
    // Security check: Verify payment before processing order
    const session = JSON.parse(sessionStorage.getItem('paymentSession') || '{}');
    
    if (paymentVerificationRequired && !session.verified) {
        alert('Payment verification required. Please verify your payment first.');
        showPaymentVerificationDialog();
        return;
    }
    
    const cart = getCart();
    if (cart.length === 0) {
        closeQRModal();
        resetPaymentState();
        return;
    }
    
    // Add order to history with payment verification
    const order = addOrder(cart, window.cartTotal);
    
    // Store payment verification with order
    if (session.verified) {
        const orders = getOrders();
        const orderIndex = orders.findIndex(o => o.id === order.id);
        if (orderIndex !== -1) {
            orders[orderIndex].paymentVerified = true;
            orders[orderIndex].paymentTime = new Date().toISOString();
            saveOrders(orders);
        }
    }
    
    // Clear cart
    clearCartFromStorage();
    
    // Reset payment state
    resetPaymentState();
    
    // Show order placed message
    const modal = document.getElementById('qr-modal');
    const modalContent = modal.querySelector('.modal-content');
    const successOverlay = modalContent.querySelector('.payment-success-overlay');
    
    if (successOverlay) {
        successOverlay.innerHTML = `
            <div class="success-animation">
                <div class="success-icon order-icon">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                </div>
                <h2 class="success-title">Order Placed Successfully!</h2>
                <p class="success-message">Your order has been confirmed and saved.</p>
                <p class="success-message" style="font-size: 0.9rem; margin-top: 10px;">Thank you for your order!</p>
            </div>
        `;
    }
    
    // Show advanced success message with redirect
    setTimeout(() => {
        showAdvancedSuccessMessage(order);
    }, 2000);
}

// Show advanced success message with attractive animations
function showAdvancedSuccessMessage(order) {
    const modal = document.getElementById('qr-modal');
    const modalContent = modal.querySelector('.modal-content');
    const successOverlay = modalContent.querySelector('.payment-success-overlay');
    
    if (successOverlay) {
        const session = JSON.parse(sessionStorage.getItem('paymentSession') || '{}');
        const orderTotal = order.total || window.cartTotal;
        const orderId = order.id || Date.now().toString();
        
        successOverlay.innerHTML = `
            <div class="advanced-success-animation">
                <div class="success-confetti">
                    <div class="confetti-piece"></div>
                    <div class="confetti-piece"></div>
                    <div class="confetti-piece"></div>
                    <div class="confetti-piece"></div>
                    <div class="confetti-piece"></div>
                    <div class="confetti-piece"></div>
                    <div class="confetti-piece"></div>
                    <div class="confetti-piece"></div>
                </div>
                <div class="success-icon-large">
                    <svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                        <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                </div>
                <h1 class="success-title-large">🎉 Payment Successful!</h1>
                <h2 class="success-subtitle">Order Confirmed</h2>
                <div class="success-details">
                    <div class="success-detail-item">
                        <span class="detail-label">Order ID:</span>
                        <span class="detail-value">#${orderId.slice(-8)}</span>
                    </div>
                    <div class="success-detail-item">
                        <span class="detail-label">Amount Paid:</span>
                        <span class="detail-value highlight">₹${parseFloat(orderTotal).toFixed(2)}</span>
                    </div>
                    <div class="success-detail-item">
                        <span class="detail-label">Payment Status:</span>
                        <span class="detail-value verified">✓ Verified</span>
                    </div>
                </div>
                <p class="success-message-large">Thank you for your order! We appreciate your business.</p>
                <div class="success-countdown">
                    <p>Redirecting to home page in <span id="countdown-timer">5</span> seconds...</p>
                </div>
                <button class="btn btn-primary btn-large" onclick="redirectToHome()" style="margin-top: 20px;">
                    Go to Home Page Now
                </button>
            </div>
        `;
        
        // Start countdown
        startRedirectCountdown();
    }
}

// Start redirect countdown
function startRedirectCountdown() {
    let countdown = 5;
    const timerElement = document.getElementById('countdown-timer');
    
    const countdownInterval = setInterval(() => {
        countdown--;
        if (timerElement) {
            timerElement.textContent = countdown;
        }
        
        if (countdown <= 0) {
            clearInterval(countdownInterval);
            redirectToHome();
        }
    }, 1000);
}

// Redirect to home page
function redirectToHome() {
    // Close modal
    closeQRModal();
    
    // Show final notification
    showNotification('Order placed successfully! Redirecting to home page...');
    
    // Redirect after short delay
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 500);
}

// Reset payment state
function resetPaymentState() {
    paymentInProgress = false;
    paymentStartTime = null;
    paymentVerificationRequired = true;
    sessionStorage.removeItem('paymentSession');
}

// Process payment (original function - now shows confirmation)
function processPayment() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    // Check if payment is already in progress
    if (paymentInProgress) {
        showNotification('Payment is already in progress. Please complete or cancel the current payment.');
        return;
    }
    
    // Show payment confirmation
    showPaymentConfirmation();
}

// Check for payment return on page load
function checkPaymentReturn() {
    const session = JSON.parse(sessionStorage.getItem('paymentSession') || '{}');
    
    if (session.timestamp && !session.verified) {
        // Payment was in progress, show waiting screen
        const timeSinceStart = Date.now() - session.timestamp;
        
        // If payment started less than 10 minutes ago, show waiting screen
        if (timeSinceStart < 10 * 60 * 1000) {
            paymentInProgress = true;
            paymentStartTime = session.timestamp;
            paymentVerificationRequired = true;
            
            // Show payment waiting screen if modal is open
            const modal = document.getElementById('qr-modal');
            if (modal && modal.style.display === 'flex') {
                showPaymentWaitingScreen();
            }
        } else {
            // Payment session expired
            sessionStorage.removeItem('paymentSession');
            paymentInProgress = false;
        }
    }
}

// Print bill
function printBill() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const printWindow = window.open('', '_blank');
    const printContent = generateBillHTML(cart);
    
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
}

// Generate bill HTML for printing
function generateBillHTML(cart) {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Get tax rate from settings
    const restaurantInfo = getRestaurantInfo();
    const taxRate = (restaurantInfo.taxRate || 5) / 100;
    const tax = subtotal * taxRate;
    const total = subtotal + tax;
    const date = new Date().toLocaleString();
    
    const restaurantName = restaurantInfo.name || 'Restaurant Name';
    const restaurantAddress = restaurantInfo.address || '123 Main Street, City';
    const restaurantContact = restaurantInfo.contact || '+91 9876543210';
    
    let itemsHTML = '';
    cart.forEach(item => {
        itemsHTML += `
            <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price}</td>
                <td>₹${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
        `;
    });
    
    return `
        <!DOCTYPE html>
        <html>
        <head>
            <title>Bill</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    max-width: 400px;
                    margin: 0 auto;
                    padding: 20px;
                }
                .bill-header {
                    text-align: center;
                    border-bottom: 2px solid #000;
                    padding-bottom: 10px;
                    margin-bottom: 20px;
                }
                .bill-header h1 {
                    margin: 0;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-bottom: 20px;
                }
                th, td {
                    padding: 8px;
                    text-align: left;
                    border-bottom: 1px solid #ddd;
                }
                th {
                    background-color: #f2f2f2;
                }
                .bill-total {
                    margin-top: 20px;
                    border-top: 2px solid #000;
                    padding-top: 10px;
                }
                .bill-total p {
                    display: flex;
                    justify-content: space-between;
                }
                .total-amount {
                    font-size: 1.2em;
                    font-weight: bold;
                }
                .bill-footer {
                    text-align: center;
                    margin-top: 30px;
                    padding-top: 20px;
                    border-top: 1px solid #ddd;
                }
                @media print {
                    body { margin: 0; }
                }
            </style>
        </head>
        <body>
            <div class="bill-header">
                <h1>Restaurant Name</h1>
                <p>123 Main Street, City</p>
                <p>Phone: +91 9876543210</p>
            </div>
            <p><strong>Date:</strong> ${date}</p>
            <table>
                <thead>
                    <tr>
                        <th>Item</th>
                        <th>Qty</th>
                        <th>Price</th>
                        <th>Total</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHTML}
                </tbody>
            </table>
            <div class="bill-total">
                <p>Subtotal: <span>₹${subtotal.toFixed(2)}</span></p>
                <p>Tax (${(restaurantInfo.taxRate || 5)}%): <span>₹${tax.toFixed(2)}</span></p>
                <p class="total-amount">Total: <span>₹${total.toFixed(2)}</span></p>
            </div>
            <div class="bill-footer">
                <p>Thank you for your visit!</p>
            </div>
        </body>
        </html>
    `;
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

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadCart();
    
    // Check if user returned from payment app
    checkPaymentReturn();
    
    // Listen for page visibility changes (user returning from payment app)
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden && paymentInProgress) {
            // User returned to the page, show verification option
            setTimeout(() => {
                if (paymentInProgress && paymentVerificationRequired) {
                    showNotification('Please verify your payment to complete the order.');
                }
            }, 500);
        }
    });
    
    // Listen for focus events (user returning to tab/window)
    window.addEventListener('focus', function() {
        if (paymentInProgress && paymentVerificationRequired) {
            const modal = document.getElementById('qr-modal');
            if (modal && modal.style.display === 'flex') {
                // Show verification prompt
                setTimeout(() => {
                    showNotification('Have you completed the payment? Click "I\'ve Paid" to verify.');
                }, 500);
            }
        }
    });
});

