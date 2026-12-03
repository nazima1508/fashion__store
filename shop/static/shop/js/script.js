// Получаем корзину из LocalStorage
let cart = JSON.parse(localStorage.getItem('cart')) || [];

function updateCartCount() {
    let count = cart.reduce((sum, item) => sum + item.quantity, 0);

    let cartCount = document.getElementById('cart-count');

    if (cartCount) {
        cartCount.textContent = count;
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
}

// Добавление товара в корзину
function addToCart(id, name, price) {

    let product = cart.find(item => item.id === id);

    if (product) {
        product.quantity++;
    } else {
        cart.push({
            id: id,
            name: name,
            price: price,
            quantity: 1
        });
    }

    saveCart();
    alert('Товар добавлен в корзину!');
}

// Обработка кнопок добавления
document.querySelectorAll('.add-to-cart').forEach(button => {

    button.addEventListener('click', function() {

        let id = this.dataset.id;
        let name = this.dataset.name;
        let price = Number(this.dataset.price);

        addToCart(id, name, price);

    });

});

// Отображение товаров в корзине
function displayCart() {

    let cartItems = document.getElementById('cart-items');
    let totalElement = document.getElementById('total');

    if (!cartItems || !totalElement) return;

    cartItems.innerHTML = '';

    let total = 0;

    cart.forEach(item => {

        let sum = item.price * item.quantity;
        total += sum;

        cartItems.innerHTML += `
            <div class="cart-item">

                <div>
                    <h3>${item.name}</h3>
                    <p>${item.price} сом</p>

                    <button onclick="changeQuantity('${item.id}', -1)">−</button>

                    <span>${item.quantity}</span>

                    <button onclick="changeQuantity('${item.id}', 1)">+</button>
                </div>

                <div>
                    <p>${sum.toFixed(2)} сом</p>

                    <button onclick="removeFromCart('${item.id}')">
                        Удалить
                    </button>
                </div>

            </div>
        `;
    });

    if (cart.length === 0) {
        cartItems.innerHTML = '<p>Ваша корзина пока пуста.</p>';
    }

    totalElement.textContent = total.toFixed(2);
}

// Изменение количества товара
function changeQuantity(id, amount) {

    let product = cart.find(item => item.id === id);

    if (!product) return;

    product.quantity += amount;

    if (product.quantity <= 0) {
        cart = cart.filter(item => item.id !== id);
    }

    saveCart();
    displayCart();
    updateCartCount();
}

// Удаление товара
function removeFromCart(id) {

    cart = cart.filter(item => item.id !== id);

    saveCart();
    displayCart();
}

// Очистка корзины
function clearCart() {

    cart = [];

    saveCart();
    displayCart();
}

// Поиск и фильтрация товаров
function filterProducts() {

    let search = document.getElementById('search');
    let category = document.getElementById('category-filter');

    let cards = document.querySelectorAll('.product-card');

    if (!search || !category) return;

    let searchText = search.value.toLowerCase();
    let selectedCategory = category.value;

    cards.forEach(card => {

        let name = card.dataset.name;
        let productCategory = card.dataset.category;

        let matchesName = name.includes(searchText);

        let matchesCategory =
            selectedCategory === 'all' ||
            productCategory === selectedCategory;

        card.style.display =
            matchesName && matchesCategory ? '' : 'none';

    });
}

let searchInput = document.getElementById('search');
let categoryFilter = document.getElementById('category-filter');

if (searchInput) {
    searchInput.addEventListener('input', filterProducts);
}

if (categoryFilter) {
    categoryFilter.addEventListener('change', filterProducts);
}

// Показываем корзину при открытии страницы
displayCart();



// Отправка заказа на сервер Django

const checkoutForm = document.getElementById('checkout-form');

if (checkoutForm) {

    checkoutForm.addEventListener('submit', async function(event) {

        event.preventDefault();

        const name = document.getElementById('customer-name').value.trim();
        const phone = document.getElementById('customer-phone').value.trim();

        const message = document.getElementById('order-message');

        if (cart.length === 0) {
            message.textContent = 'Ваша корзина пуста!';
            return;
        }

        const csrfToken = document.querySelector(
            '[name=csrfmiddlewaretoken]'
        ).value;

        try {

            const response = await fetch('/create-order/', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken
                },

                body: JSON.stringify({
                    name: name,
                    phone: phone,
                    items: cart.map(item => ({
                        id: item.id,
                        quantity: item.quantity
                    }))
                })

            });

            const result = await response.json();

     if (result.success) {

    cart = [];
    saveCart();

    window.location.href = '/order-success/';

} else {
                message.textContent = result.message;

            }

        } catch (error) {

            message.textContent = 'Не удалось отправить заказ. Попробуйте ещё раз.';

        }

    });

}


// Сортировка товаров по цене

function sortProducts() {

    const sortFilter = document.getElementById('sort-filter');
    const productsContainer = document.querySelector('.products');

    if (!sortFilter || !productsContainer) return;

    const cards = Array.from(
        productsContainer.querySelectorAll('.product-card')
    );

    const sortType = sortFilter.value;

    if (sortType === 'ascending') {

        cards.sort((a, b) => {
            return Number(a.dataset.price) - Number(b.dataset.price);
        });

    } else if (sortType === 'descending') {

        cards.sort((a, b) => {
            return Number(b.dataset.price) - Number(a.dataset.price);
        });

    }

    cards.forEach(card => {
        productsContainer.appendChild(card);
    });

    filterProducts();
}

// Подключаем сортировку

const sortFilter = document.getElementById('sort-filter');

if (sortFilter) {
    sortFilter.addEventListener('change', sortProducts);
}
