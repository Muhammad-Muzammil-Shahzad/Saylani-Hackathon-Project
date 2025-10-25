// Main JavaScript for index.html

// Global variables
let allProducts = [];
let filteredProducts = [];
let categories = [];

// DOM elements
const productsContainer = document.getElementById('products-container');
const loadingSpinner = document.getElementById('loading-spinner');
const priceRange = document.getElementById('price-range');
const minPriceDisplay = document.getElementById('min-price');
const maxPriceDisplay = document.getElementById('max-price');
const categoryFilter = document.getElementById('category-filter');
const cartCount = document.getElementById('cart-count');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    fetchProducts();
    
    // Event listeners
    priceRange.addEventListener('input', handlePriceFilter);
    categoryFilter.addEventListener('change', handleCategoryFilter);
});

// Fetch products from API
async function fetchProducts() {
    try {
        loadingSpinner.classList.remove('d-none');
        productsContainer.innerHTML = '';
        
        const response = await fetch('https://fakestoreapi.com/products');
        allProducts = await response.json();
        
        // Extract unique categories
        categories = [...new Set(allProducts.map(product => product.category))];
        populateCategoryFilter();
        
        // Display all products initially
        filteredProducts = [...allProducts];
        displayProducts(filteredProducts);
        
        loadingSpinner.classList.add('d-none');
    } catch (error) {
        console.error('Error fetching products:', error);
        loadingSpinner.innerHTML = `
            <div class="alert alert-danger">
                <h4>Error Loading Products</h4>
                <p>Failed to fetch products. Please try again later.</p>
            </div>
        `;
    }
}

// Populate category filter dropdown
function populateCategoryFilter() {
    categoryFilter.innerHTML = '<option value="all">All Categories</option>';
    
    categories.forEach(category => {
        const formattedCategory = category
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
            
        categoryFilter.innerHTML += `
            <option value="${category}">${formattedCategory}</option>
        `;
    });
}

// Display products in the grid
function displayProducts(products) {
    if (products.length === 0) {
        productsContainer.innerHTML = `
            <div class="col-12 text-center">
                <div class="alert alert-info">
                    <h4>No products found</h4>
                    <p>Try adjusting your filters to see more products.</p>
                </div>
            </div>
        `;
        return;
    }
    
    productsContainer.innerHTML = '';
    
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsContainer.appendChild(productCard);
    });
}

// Create product card HTML
function createProductCard(product) {
    const col = document.createElement('div');
    col.className = 'col-md-6 col-lg-4 col-xl-3 mb-4';
    
    col.innerHTML = `
        <div class="card product-card h-100">
            <img src="${product.image}" class="card-img-top product-image" alt="${product.title}">
            <div class="card-body d-flex flex-column">
                <h5 class="card-title">${product.title.substring(0, 50)}${product.title.length > 50 ? '...' : ''}</h5>
                <div class="rating mb-2">
                    ${generateStarRating(product.rating.rate)}
                    <small class="text-muted">(${product.rating.count})</small>
                </div>
                <p class="card-text price">$${product.price.toFixed(2)}</p>
                <div class="mt-auto">
                    <button class="btn btn-primary w-100 mb-2 add-to-cart" data-id="${product.id}">
                        <i class="fas fa-shopping-cart"></i> Add to Cart
                    </button>
                    <button class="btn btn-outline-secondary w-100 view-details" data-id="${product.id}">
                        <i class="fas fa-eye"></i> View Details
                    </button>
                </div>
            </div>
        </div>
    `;
    
    // Add event listeners to buttons
    col.querySelector('.add-to-cart').addEventListener('click', () => addToCart(product));
    col.querySelector('.view-details').addEventListener('click', () => showProductDetails(product));
    
    return col;
}

// Generate star rating HTML
function generateStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
    
    let stars = '';
    
    // Full stars
    for (let i = 0; i < fullStars; i++) {
        stars += '<i class="fas fa-star"></i>';
    }
    
    // Half star
    if (halfStar) {
        stars += '<i class="fas fa-star-half-alt"></i>';
    }
    
    // Empty stars
    for (let i = 0; i < emptyStars; i++) {
        stars += '<i class="far fa-star"></i>';
    }
    
    return stars;
}

// Handle price filter
function handlePriceFilter() {
    const maxPrice = parseInt(priceRange.value);
    maxPriceDisplay.textContent = `$${maxPrice}`;
    
    applyFilters();
}

// Handle category filter
function handleCategoryFilter() {
    applyFilters();
}

// Apply both price and category filters
function applyFilters() {
    const maxPrice = parseInt(priceRange.value);
    const selectedCategory = categoryFilter.value;
    
    filteredProducts = allProducts.filter(product => {
        const priceMatch = product.price <= maxPrice;
        const categoryMatch = selectedCategory === 'all' || product.category === selectedCategory;
        
        return priceMatch && categoryMatch;
    });
    
    displayProducts(filteredProducts);
}

// Add product to cart
function addToCart(product) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Check if product already exists in cart
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    // Show success message
    showToast(`${product.title.substring(0, 30)}... added to cart!`);
}

// Update cart count in navbar
function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
}

// Show product details in modal
function showProductDetails(product) {
    const modalTitle = document.getElementById('modal-product-title');
    const modalBody = document.getElementById('modal-product-body');
    const modalAddToCart = document.getElementById('modal-add-to-cart');
    
    modalTitle.textContent = product.title;
    
    modalBody.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <img src="${product.image}" class="modal-product-image w-100" alt="${product.title}">
            </div>
            <div class="col-md-6">
                <h4>${product.title}</h4>
                <div class="rating mb-2">
                    ${generateStarRating(product.rating.rate)}
                    <span class="text-muted">(${product.rating.count} reviews)</span>
                </div>
                <p class="price h4">$${product.price.toFixed(2)}</p>
                <p class="mb-3">${product.description}</p>
                <p><strong>Category:</strong> ${product.category.charAt(0).toUpperCase() + product.category.slice(1)}</p>
            </div>
        </div>
    `;
    
    // Update add to cart button
    modalAddToCart.onclick = () => {
        addToCart(product);
        // Close modal after adding to cart
        const modal = bootstrap.Modal.getInstance(document.getElementById('productModal'));
        modal.hide();
    };
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('productModal'));
    modal.show();
}

// Show toast notification
function showToast(message) {
    // Create toast element if it doesn't exist
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container position-fixed bottom-0 end-0 p-3';
        document.body.appendChild(toastContainer);
    }
    
    const toastId = 'toast-' + Date.now();
    const toastHTML = `
        <div id="${toastId}" class="toast align-items-center text-bg-success border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `;
    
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