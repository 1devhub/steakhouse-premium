// ===== DOM Elements =====
const burgerBtn = document.getElementById('burgerBtn');
const mobileMenu = document.getElementById('mobileMenu');
const cartBtn = document.getElementById('cartBtn');
const cartModal = document.getElementById('cartModal');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartTotalValue = document.getElementById('cartTotalValue');
const cartCount = document.getElementById('cartCount');
const checkoutBtn = document.getElementById('checkoutBtn');
const customizeModal = document.getElementById('customizeModal');
const customizeOverlay = document.getElementById('customizeOverlay');
const customizeClose = document.getElementById('customizeClose');
const customizeForm = document.getElementById('customizeForm');
const customizeTitle = document.getElementById('customizeTitle');
const successModal = document.getElementById('successModal');
const successOverlay = document.getElementById('successOverlay');
const successClose = document.getElementById('successClose');
const successOk = document.getElementById('successOk');
const callbackModal = document.getElementById('callbackModal');
const callbackOverlay = document.getElementById('callbackOverlay');
const callbackClose = document.getElementById('callbackClose');
const callbackForm = document.getElementById('callbackForm');
const reservationForm = document.getElementById('reservationForm');
const heroSlider = document.getElementById('heroSlider');
const sliderPrev = document.getElementById('sliderPrev');
const sliderNext = document.getElementById('sliderNext');
const sliderDots = document.getElementById('sliderDots');

// ===== Cart State =====
let cart = [];

// ===== Mobile Menu =====
burgerBtn?.addEventListener('click', () => {
    burgerBtn.classList.toggle('active');
    mobileMenu.classList.toggle('active');
    document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
});

// Close mobile menu on link click
document.querySelectorAll('.mobile-menu__link').forEach(link => {
    link.addEventListener('click', () => {
        burgerBtn.classList.remove('active');
        mobileMenu.classList.remove('active');
        document.body.style.overflow = '';
    });
});

// ===== Hero Slider =====
let currentSlide = 0;
const slides = heroSlider?.querySelectorAll('.slider__slide');
const dots = sliderDots?.querySelectorAll('.slider__dot');
let slideInterval;

function goToSlide(index) {
    if (!slides || !dots) return;
    
    slides[currentSlide].classList.remove('slider__slide--active');
    dots[currentSlide].classList.remove('slider__dot--active');
    
    currentSlide = index;
    
    if (currentSlide >= slides.length) currentSlide = 0;
    if (currentSlide < 0) currentSlide = slides.length - 1;
    
    slides[currentSlide].classList.add('slider__slide--active');
    dots[currentSlide].classList.add('slider__dot--active');
}

function nextSlide() {
    goToSlide(currentSlide + 1);
}

function prevSlide() {
    goToSlide(currentSlide - 1);
}

function startSlider() {
    slideInterval = setInterval(nextSlide, 5000);
}

function stopSlider() {
    clearInterval(slideInterval);
}

sliderNext?.addEventListener('click', () => {
    stopSlider();
    nextSlide();
    startSlider();
});

sliderPrev?.addEventListener('click', () => {
    stopSlider();
    prevSlide();
    startSlider();
});

dots?.forEach(dot => {
    dot.addEventListener('click', () => {
        stopSlider();
        goToSlide(parseInt(dot.dataset.slide));
        startSlider();
    });
});

startSlider();

// ===== Add to Cart =====
document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
        const id = btn.dataset.id;
        const name = btn.dataset.name;
        const price = parseInt(btn.dataset.price);
        
        customizeTitle.textContent = `Настройте ${name}`;
        document.getElementById('customizeItemId').value = id;
        document.getElementById('customizeItemName').value = name;
        document.getElementById('customizeItemPrice').value = price;
        
        openModal(customizeModal);
    });
});

// ===== Customize Form =====
customizeForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = document.getElementById('customizeItemId').value;
    const name = document.getElementById('customizeItemName').value;
    const basePrice = parseInt(document.getElementById('customizeItemPrice').value);
    const doneness = customizeForm.doneness.value;
    const side = customizeForm.side.value;
    const sauce = customizeForm.sauce.value;
    
    // Calculate additional costs
    let extraCost = 0;
    const sidePrices = { fries: 150, mashed: 150, vegetables: 200, salad: 180 };
    const saucePrices = { bbq: 100, pepper: 100, garlic: 80, mustard: 80 };
    
    if (side !== 'none') extraCost += sidePrices[side] || 0;
    if (sauce !== 'none') extraCost += saucePrices[sauce] || 0;
    
    const totalPrice = basePrice + extraCost;
    
    // Check if item already exists with same options
    const existingIndex = cart.findIndex(item => 
        item.id === id && 
        item.doneness === doneness && 
        item.side === side && 
        item.sauce === sauce
    );
    
    if (existingIndex > -1) {
        cart[existingIndex].qty++;
    } else {
        cart.push({
            id,
            name,
            price: totalPrice,
            doneness,
            side,
            sauce,
            qty: 1
        });
    }
    
    updateCart();
    closeAllModals();
    openModal(cartModal);
});

// ===== Update Cart =====
function updateCart() {
    if (!cartItems || !cartCount) return;
    
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    cartCount.textContent = totalItems;
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">Корзина пуста</p>';
        cartTotal.style.display = 'none';
        checkoutBtn.style.display = 'none';
        return;
    }
    
    const donenessLabels = {
        rare: 'Rare',
        'medium-rare': 'Medium Rare',
        medium: 'Medium',
        'medium-well': 'Medium Well',
        'well-done': 'Well Done'
    };
    
    const sideLabels = {
        none: 'Без гарнира',
        fries: 'Картофель фри',
        mashed: 'Пюре',
        vegetables: 'Овощи на гриле',
        salad: 'Салат'
    };
    
    const sauceLabels = {
        none: 'Без соуса',
        bbq: 'BBQ',
        pepper: 'Перечный',
        garlic: 'Чесночный',
        mustard: 'Горчичный'
    };
    
    cartItems.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item__info">
                <div class="cart-item__name">${item.name}</div>
                <div class="cart-item__details">
                    ${donenessLabels[item.doneness]} | ${sideLabels[item.side]} | ${sauceLabels[item.sauce]}
                </div>
            </div>
            <div class="cart-item__controls">
                <button class="cart-item__btn" onclick="changeQty(${index}, -1)">−</button>
                <span class="cart-item__qty">${item.qty}</span>
                <button class="cart-item__btn" onclick="changeQty(${index}, 1)">+</button>
            </div>
            <div class="cart-item__price">${(item.price * item.qty).toLocaleString()} ₽</div>
            <button class="cart-item__remove" onclick="removeItem(${index})">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
            </button>
        </div>
    `).join('');
    
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    cartTotalValue.textContent = `${totalPrice.toLocaleString()} ₽`;
    cartTotal.style.display = 'flex';
    checkoutBtn.style.display = 'block';
}

function changeQty(index, delta) {
    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
        cart.splice(index, 1);
    }
    updateCart();
}

function removeItem(index) {
    cart.splice(index, 1);
    updateCart();
}

// ===== Modal Functions =====
function openModal(modal) {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
    document.body.style.overflow = '';
}

// Cart Modal
cartBtn?.addEventListener('click', () => openModal(cartModal));
cartClose?.addEventListener('click', closeAllModals);
cartOverlay?.addEventListener('click', closeAllModals);

// Customize Modal
customizeClose?.addEventListener('click', closeAllModals);
customizeOverlay?.addEventListener('click', closeAllModals);

// Success Modal
successClose?.addEventListener('click', closeAllModals);
successOverlay?.addEventListener('click', closeAllModals);
successOk?.addEventListener('click', closeAllModals);

// Callback Modal
callbackClose?.addEventListener('click', closeAllModals);
callbackOverlay?.addEventListener('click', closeAllModals);

// Close on Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
});

// ===== Checkout =====
checkoutBtn?.addEventListener('click', () => {
    cart = [];
    updateCart();
    closeAllModals();
    openModal(successModal);
});

// ===== Reservation Form =====
reservationForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    closeAllModals();
    openModal(successModal);
    reservationForm.reset();
});

// ===== Callback Form =====
callbackForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    closeAllModals();
    openModal(successModal);
    callbackForm.reset();
});

// ===== Scroll Animations =====
function initScrollAnimations() {
    const sections = document.querySelectorAll('.section__header, .product-card, .delivery__card, .service-card, .reservation__inner, .contacts__grid, .about__content');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-on-scroll', 'animated');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });
    
    sections.forEach(section => {
        section.classList.add('animate-on-scroll');
        observer.observe(section);
    });
}

// ===== Header Scroll Effect =====
function initHeaderScroll() {
    const header = document.querySelector('.header');
    let lastScroll = 0;
    
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        if (currentScroll > 100) {
            header.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
        } else {
            header.style.boxShadow = 'none';
        }
        
        lastScroll = currentScroll;
    });
}

// ===== Smooth Scroll for Anchor Links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
            const targetPosition = target.offsetTop - headerHeight;
            
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
            
            // Close mobile menu if open
            burgerBtn?.classList.remove('active');
            mobileMenu?.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
});

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', () => {
    initScrollAnimations();
    initHeaderScroll();
    updateCart();
});