// JavaScript for cart.html

// DOM elements
const cartItemsContainer = document.getElementById('cart-items-container');
const emptyCartMessage = document.getElementById('empty-cart-message');
const cartSummary = document.getElementById('cart-summary');
const cartSubtotal = document.getElementById('cart-subtotal');
const cartShipping = document.getElementById('cart-shipping');
const cartTax = document.getElementById('cart-tax');
const cartTotal = document.getElementById('cart-total');
const cartCount = document.getElementById('cart-count');

// Initialize the cart page
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    displayCartItems();
});

// Display cart items
function displayCartItems() {
    const cart = getCartFromStorage();
    
    if (cart.length === 0) {
        showEmptyCart();
        return;
    }
    
    showCartItems(cart);
    updateCartSummary(cart);
}

// Get cart from localStorage
function getCartFromStorage() {
    try {
        return JSON.parse(localStorage.getItem('cart')) || [];
    } catch (error) {
        console.error('Error reading cart from localStorage:', error);
        return [];
    }
}

// Show empty cart message
function showEmptyCart() {
    emptyCartMessage.classList.remove('d-none');
    cartItemsContainer.innerHTML = '';
    cartSummary.classList.add('d-none');
}

// Show cart items
function showCartItems(cart) {
    emptyCartMessage.classList.add('d-none');
    cartSummary.classList.remove('d-none');
    
    cartItemsContainer.innerHTML = '';
    
    cart.forEach(item => {
        const cartItem = createCartItem(item);
        cartItemsContainer.appendChild(cartItem);
    });
}

// Create cart item HTML
function createCartItem(item) {
    const itemTotal = (item.price * item.quantity).toFixed(2);
    
    const cartItemDiv = document.createElement('div');
    cartItemDiv.className = 'card mb-3';
    cartItemDiv.innerHTML = `
        <div class="card-body">
            <div class="row align-items-center">
                <div class="col-md-2 col-4">
                    <img src="${item.image}" class="cart-item-image w-100" alt="${item.title}">
                </div>
                <div class="col-md-4 col-8">
                    <h5 class="card-title">${item.title}</h5>
                    <p class="card-text text-muted">${item.category || 'General'}</p>
                </div>
                <div class="col-md-2 col-4 text-md-start text-center">
                    <p class="card-text price h5">$${item.price.toFixed(2)}</p>
                </div>
                <div class="col-md-2 col-4">
                    <div class="quantity-controls d-flex justify-content-center align-items-center">
                        <button class="btn btn-outline-secondary btn-sm decrease-quantity" data-id="${item.id}">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity mx-3 fw-bold">${item.quantity}</span>
                        <button class="btn btn-outline-secondary btn-sm increase-quantity" data-id="${item.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                </div>
                <div class="col-md-1 col-4 text-md-center text-end">
                    <p class="h6">$${itemTotal}</p>
                </div>
                <div class="col-md-1 col-12 text-md-end text-center mt-md-0 mt-3">
                    <button class="btn btn-danger btn-sm delete-item" data-id="${item.id}">
                        <i class="fas fa-trash"></i> Remove
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Add event listeners to buttons
    cartItemDiv.querySelector('.decrease-quantity').addEventListener('click', () => updateQuantity(item.id, -1));
    cartItemDiv.querySelector('.increase-quantity').addEventListener('click', () => updateQuantity(item.id, 1));
    cartItemDiv.querySelector('.delete-item').addEventListener('click', () => removeFromCart(item.id));
    
    return cartItemDiv;
}

// Update cart summary
function updateCartSummary(cart) {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shipping = subtotal > 50 ? 0 : 4.99; // Free shipping over $50
    const tax = subtotal * 0.08; // 8% tax
    
    cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
    cartShipping.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`;
    cartTax.textContent = `$${tax.toFixed(2)}`;
    cartTotal.textContent = `$${(subtotal + shipping + tax).toFixed(2)}`;
}

// Update item quantity
function updateQuantity(productId, change) {
    let cart = getCartFromStorage();
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        cart[itemIndex].quantity += change;
        
        // Remove item if quantity becomes 0 or less
        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
            showToast('Item removed from cart');
        } else {
            showToast(`Quantity updated to ${cart[itemIndex].quantity}`);
        }
        
        saveCartToStorage(cart);
        updateCartCount();
        displayCartItems();
    }
}

// Remove item from cart
function removeFromCart(productId) {
    let cart = getCartFromStorage();
    const itemIndex = cart.findIndex(item => item.id === productId);
    
    if (itemIndex !== -1) {
        const itemName = cart[itemIndex].title;
        cart.splice(itemIndex, 1);
        
        saveCartToStorage(cart);
        updateCartCount();
        displayCartItems();
        
        showToast(`${itemName.substring(0, 30)}... removed from cart`);
    }
}

// Save cart to localStorage
function saveCartToStorage(cart) {
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {
        console.error('Error saving cart to localStorage:', error);
        showToast('Error saving cart data');
    }
}

// Update cart count in navbar
function updateCartCount() {
    const cart = getCartFromStorage();
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}

// Show toast notification
function showToast(message, type = 'info') {
    // Create toast element
    const toastId = 'toast-' + Date.now();
    const toastHTML = `
        <div id="${toastId}" class="toast align-items-center text-bg-${type === 'error' ? 'danger' : type} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    <i class="fas ${type === 'error' ? 'fa-exclamation-triangle' : 'fa-info-circle'} me-2"></i>
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
    const toastContainer = document.getElementById('toast-container');
    toastContainer.innerHTML += toastHTML;
    
    // Show toast
    const toastElement = document.getElementById(toastId);
    const toast = new bootstrap.Toast(toastElement);
    toast.show();
    
    // Remove toast from DOM after it's hidden
    toastElement.addEventListener('hidden.bs.toast', () => {
        toastElement.remove();
    });
}

// Export functions for use in other files (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        getCartFromStorage,
        saveCartToStorage,
        updateCartCount
    };
}