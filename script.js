// المتغيرات العامة
let allProducts = [];
let cart = [];
let selectedCategories = [];

// تعريف أيقونات النجوم كمتغيرات نصية (طريقة شائعة للمبتدئين لتفادي تعقيد الكود)
// نجمة ممتلئة (صفراء)
const fullStar = `<svg class="w-4 h-4 text-yellow-400 fill-current inline" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 .587l3.668 7.568 8.332 1.151-6.064 5.828 1.48 8.279-7.416-3.967-7.417 3.967 1.481-8.279-6.064-5.828 8.332-1.151z"/></svg>`;

// نجمة فارغة (رمادية)
const emptyStar = `<svg class="w-4 h-4 text-gray-300 fill-current inline" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 .587l3.668 7.568 8.332 1.151-6.064 5.828 1.48 8.279-7.416-3.967-7.417 3.967 1.481-8.279-6.064-5.828 8.332-1.151z"/></svg>`;


const grid = document.getElementById('product-grid');
const cartContainer = document.getElementById('cart-items');
const totalEl = document.getElementById('cart-total');
const countEl = document.getElementById('cart-count');

window.onload = function () {
    getData();
    startSimpleTimer();

    document.getElementById('search-input').addEventListener('keyup', () => {
        applyFilters();
    });

    document.getElementById('checkout-btn').addEventListener('click', () => {
        if (cart.length > 0) {
            cart = [];
            updateCartHTML();
            document.getElementById('success_modal').showModal();
        }
    });
};

async function getData() {
    const resProducts = await fetch('https://fakestoreapi.com/products');
    allProducts = await resProducts.json();
    showProducts(allProducts);

    const resCats = await fetch('https://fakestoreapi.com/products/categories');
    const categories = await resCats.json();

    const catContainer = document.getElementById('category-filters');
    catContainer.innerHTML = `<button class="btn btn-sm bg-orange-500 text-white" onclick="toggleCategory('all')">All</button>`;

    categories.forEach(cat => {
        catContainer.innerHTML += `
            <button class="btn btn-sm bg-gray-100" onclick="toggleCategory('${cat}')">${cat}</button>
        `;
    });
}

// دالة مساعدة بسيطة لرسم النجوم (عشان لا نكرر الكود)
function getStarsHTML(rate) {
    let html = '';
    const roundedRate = Math.round(rate);

    // تكرار 5 مرات (عدد النجوم الكلي)
    for (let i = 1; i <= 5; i++) {
        if (i <= roundedRate) {
            html += fullStar; // أضف نجمة صفراء
        } else {
            html += emptyStar; // أضف نجمة رمادية
        }
    }
    return html;
}

function showProducts(products) {
    grid.innerHTML = '';

    if (products.length === 0) {
        document.getElementById('no-results').classList.remove('hidden');
        return;
    }
    document.getElementById('no-results').classList.add('hidden');

    products.forEach(product => {
        // استدعاء دالة النجوم البسيطة
        const starsHTML = getStarsHTML(product.rating.rate);

        grid.innerHTML += `
            <div class="card bg-white shadow-md p-4 border h-full flex flex-col justify-between">
                <div class="cursor-pointer" onclick="openModal(${product.id})">
                    <figure class="h-48 flex justify-center items-center">
                        <img src="${product.image}" class="h-full object-contain hover:scale-105 transition">
                    </figure>
                    <h2 class="font-bold text-sm mt-4 mb-2 line-clamp-2">${product.title}</h2>
                    <!-- هنا نضع كود النجوم -->
                    <div class="flex items-center gap-1 mb-2">
                        ${starsHTML} 
                        <span class="text-xs text-gray-400">(${product.rating.count})</span>
                    </div>
                </div>
                
                <div class="flex justify-between items-center mt-auto border-t pt-2">
                    <span class="font-bold text-lg">$${product.price}</span>
                    <button class="btn btn-sm bg-orange-500 text-white" onclick="addToCart(${product.id})">
                        Add +
                    </button>
                </div>
            </div>
        `;
    });
}

function toggleCategory(cat) {
    if (cat === 'all') {
        selectedCategories = [];
    } else {
        const index = selectedCategories.indexOf(cat);
        if (index > -1) {
            selectedCategories.splice(index, 1);
        } else {
            selectedCategories.push(cat);
        }
    }
    updateButtonColors();
    applyFilters();
}

function updateButtonColors() {
    const btns = document.getElementById('category-filters').getElementsByTagName('button');
    for (let btn of btns) {
        const catName = btn.innerText;
        btn.className = 'btn btn-sm bg-gray-100';

        if (selectedCategories.length === 0 && catName === 'All') {
            btn.className = 'btn btn-sm bg-orange-500 text-white';
        }
        else if (selectedCategories.includes(catName)) {
            btn.className = 'btn btn-sm bg-orange-500 text-white';
        }
    }
}

function applyFilters() {
    const searchText = document.getElementById('search-input').value.toLowerCase();
    let filtered = allProducts;

    if (searchText) {
        filtered = filtered.filter(p => p.title.toLowerCase().includes(searchText));
    }
    if (selectedCategories.length > 0) {
        filtered = filtered.filter(p => selectedCategories.includes(p.category));
    }
    showProducts(filtered);
}

function addToCart(id) {
    const product = allProducts.find(p => p.id === id);
    const item = cart.find(i => i.id === id);
    if (item) {
        item.qty++;
    } else {
        product.qty = 1;
        cart.push(product);
    }
    updateCartHTML();
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartHTML();
}

function updateCartHTML() {
    cartContainer.innerHTML = '';
    let total = 0;
    let count = 0;

    cart.forEach(item => {
        total += item.price * item.qty;
        count += item.qty;

        cartContainer.innerHTML += `
            <div class="flex justify-between items-center mb-3 border-b pb-2">
                <div class="flex items-center gap-2">
                    <img src="${item.image}" width="40">
                    <div>
                        <p class="text-xs font-bold truncate w-32">${item.title}</p>
                        <p class="text-xs text-gray-500">${item.qty} x $${item.price}</p>
                    </div>
                </div>
                <button onclick="removeFromCart(${item.id})" class="text-red-500 font-bold">X</button>
            </div>
        `;
    });

    totalEl.innerText = '$' + total.toFixed(2);
    countEl.innerText = count;

    if (cart.length === 0) cartContainer.innerHTML = '<p class="text-center text-gray-400">Cart is empty</p>';
}

function openModal(id) {
    const product = allProducts.find(p => p.id === id);
    document.getElementById('modal-title').innerText = product.title;
    document.getElementById('modal-image').src = product.image;
    document.getElementById('modal-description').innerText = product.description;
    document.getElementById('modal-price').innerText = '$' + product.price;
    document.getElementById('modal-category').innerText = product.category;

    // إضافة النجوم داخل المودال أيضاً
    const starsContainer = document.getElementById('modal-rating');
    if (starsContainer) {
        // نستخدم نفس الدالة المساعدة
        starsContainer.innerHTML = `
            <div class="flex items-center gap-1">
                ${getStarsHTML(product.rating.rate)}
                <span class="text-xs text-gray-500">(${product.rating.count})</span>
            </div>
        `;
    }

    const modalBtn = document.getElementById('modal-add-to-cart');
    modalBtn.onclick = function () {
        addToCart(product.id);
        document.getElementById('product_modal').close();
    };

    document.getElementById('product_modal').showModal();
}

function startSimpleTimer() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    setInterval(function () {
        const now = new Date().getTime();
        const distance = tomorrow - now;

        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((distance % (1000 * 60)) / 1000);

        if (document.getElementById('days')) {
            document.getElementById('days').style.setProperty('--value', d);
            document.getElementById('hours').style.setProperty('--value', h);
            document.getElementById('minutes').style.setProperty('--value', m);
            document.getElementById('seconds').style.setProperty('--value', s);
        }
    }, 1000);
}