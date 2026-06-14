let products = [];
let isEditing = false;

const productForm = document.getElementById('product-form');
const editIdInput = document.getElementById('edit-id');
const titleInput = document.getElementById('product-title-input');
const priceInput = document.getElementById('product-price-input');
const imageInput = document.getElementById('product-image-input');
const categoryInput = document.getElementById('product-category-input');
const submitBtn = document.getElementById('submit-btn');
const formTitle = document.getElementById('form-title');


const productsContainer = document.getElementById('products-container');
const searchInput = document.getElementById('search-input');
const filterCategory = document.getElementById('filter-category');
const sortPrice = document.getElementById('sort-price');


const PLACEHOLDER_IMG = 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80';


function loadFromLocalStorage() {
    const storedProducts = localStorage.getItem('products');
    products = storedProducts ? JSON.parse(storedProducts) : [];
}

function saveToLocalStorage() {
    localStorage.setItem('products', JSON.stringify(products));
}

function addProduct(e) {
    e.preventDefault();

    const title = titleInput.value.trim();
    const price = parseFloat(priceInput.value);
    let image = imageInput.value.trim();
    const category = categoryInput.value;

    if (!title || isNaN(price)) {
        alert('Validation failed! Please input data inside both Title and Price elements.');
        return;
    }

    if (!image) {
        image = PLACEHOLDER_IMG;
    }

    if (isEditing) {
        
        const targetId = editIdInput.value;
        products = products.map(product => {
            if (product.id === targetId) {
                return { ...product, title, price, image, category };
            }
            return product;
        });
        
       
        isEditing = false;
        submitBtn.textContent = 'Add Product';
        formTitle.textContent = 'Add New Product';
    } else {
        
        const newProduct = {
            id: Date.now().toString(), 
            title,
            price,
            image,
            category
        };
        products.push(newProduct);
    }

    saveToLocalStorage();
    applyFiltersAndRender();
    clearFormFields();
}

function clearFormFields() {
    productForm.reset();
    editIdInput.value = '';
    isEditing = false;
    submitBtn.textContent = 'Add Product';
    formTitle.textContent = 'Add New Product';
}

function renderProducts(productsToDisplay) {
    productsContainer.innerHTML = '';

    if (productsToDisplay.length === 0) {
        productsContainer.innerHTML = `
            <div class="empty-state">
                <h3>No products match your parameters</h3>
                <p>Try clearing filters or type a different query.</p>
            </div>`;
        return;
    }

    productsToDisplay.forEach(product => {
        addProductToList(product);
    });
}

function addProductToList(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
        <img src="${product.image}" class="product-img" alt="${product.title}" onerror="this.src='${PLACEHOLDER_IMG}'">
        <div class="product-info">
            <span class="product-category">${product.category}</span>
            <h3 class="product-title">${product.title}</h3>
            <div class="product-price">$${product.price.toFixed(2)}</div>
            <div class="product-actions">
                <button class="btn-edit" onclick="editProduct('${product.id}')">Edit</button>
                <button class="btn-delete" onclick="deleteProduct('${product.id}')">Delete</button>
            </div>
        </div>
    `;
    productsContainer.appendChild(card);
}

window.editProduct = function(id) {
    const targetProduct = products.find(p => p.id === id);
    if (!targetProduct) return;

    
    editIdInput.value = targetProduct.id;
    titleInput.value = targetProduct.title;
    priceInput.value = targetProduct.price;
    imageInput.value = targetProduct.image === PLACEHOLDER_IMG ? '' : targetProduct.image;
    categoryInput.value = targetProduct.category;

    isEditing = true;
    submitBtn.textContent = 'Update Product';
    formTitle.textContent = 'Modify Product Details';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteProduct = function(id) {
    if (confirm('Confirm Action: Do you safely wish to remove this product data?')) {
        products = products.filter(product => product.id !== id);
        saveToLocalStorage();
        applyFiltersAndRender();
        
        if (editIdInput.value === id) {
            clearFormFields();
        }
    }
};

function applyFiltersAndRender() {
    let processedArray = [...products];

    const query = searchInput.value.toLowerCase().trim();
    if (query) {
        processedArray = processedArray.filter(product => 
            product.title.toLowerCase().includes(query)
        );
    }

    const chosenCategory = filterCategory.value;
    if (chosenCategory !== 'All') {
        processedArray = processedArray.filter(product => 
            product.category === chosenCategory
        );
    }

    const selectedSortOrder = sortPrice.value;
    if (selectedSortOrder === 'low-high') {
        processedArray.sort((a, b) => a.price - b.price);
    } else if (selectedSortOrder === 'high-low') {
        processedArray.sort((a, b) => b.price - a.price);
    }

    renderProducts(processedArray);
}

productForm.addEventListener('submit', addProduct);
searchInput.addEventListener('input', applyFiltersAndRender);
filterCategory.addEventListener('change', applyFiltersAndRender);
sortPrice.addEventListener('change', applyFiltersAndRender);

loadFromLocalStorage();
applyFiltersAndRender();