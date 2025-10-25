// JavaScript for checkout.html

// DOM elements
const checkoutItems = document.getElementById('checkout-items');
const checkoutTotal = document.getElementById('checkout-total');
const checkoutForm = document.getElementById('checkout-form');
const emptyCartMessage = document.getElementById('empty-cart-message');
const checkoutContainer = document.getElementById('checkout-container');
const cartCount = document.getElementById('cart-count');

// Initialize the checkout page
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    displayCheckoutItems();
    
    // Event listener for form submission
    checkoutForm.addEventListener('submit', handleCheckout);
});

// Display checkout items
function displayCheckoutItems() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        emptyCartMessage.classList.remove('d-none');
        checkoutContainer.classList.add('d-none');
        return;
    }
    
    emptyCartMessage.classList.add('d-none');
    checkoutContainer.classList.remove('d-none');
    
    checkoutItems.innerHTML = '';
    
    let total = 0;
    
    cart.forEach(item => {
        const checkoutItem = createCheckoutItem(item);
        checkoutItems.appendChild(checkoutItem);
        total += item.price * item.quantity;
    });
    
    checkoutTotal.textContent = `$${total.toFixed(2)}`;
}

// Create checkout item HTML
function createCheckoutItem(item) {
    const row = document.createElement('div');
    row.className = 'row mb-3 pb-3 border-bottom';
    
    row.innerHTML = `
        <div class="col-2">
            <img src="${item.image}" class="cart-item-image" alt="${item.title}">
        </div>
        <div class="col-6">
            <h6>${item.title.substring(0, 60)}${item.title.length > 60 ? '...' : ''}</h6>
        </div>
        <div class="col-2">
            <p>Qty: ${item.quantity}</p>
        </div>
        <div class="col-2 text-end">
            <p class="price">$${(item.price * item.quantity).toFixed(2)}</p>
        </div>
    `;
    
    return row;
}

// Handle checkout form submission
function handleCheckout(event) {
    event.preventDefault();
    
    // Get form data
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        address: document.getElementById('address').value,
        payment: document.getElementById('payment').value
    };
    
    // In a real application, you would send this data to a server
    console.log('Checkout data:', formData);
    
    // Show success modal
    const successModal = new bootstrap.Modal(document.getElementById('successModal'));
    successModal.show();
    
    // Clear cart
    localStorage.removeItem('cart');
    updateCartCount();
    
    // Redirect to home page after modal is closed
    document.getElementById('successModal').addEventListener('hidden.bs.modal', function() {
        window.location.href = 'index.html';
    });
}

// Update cart count in navbar
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}