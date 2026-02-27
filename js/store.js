// =============================================
// STORE.JS - LocalStorage "Database" + Logic
// =============================================

const Store = (() => {
    // ---------------------
    // Products seed data
    // ---------------------
    const SEED_PRODUCTS = [
        {
            id: 1, name: 'Top', slug: 'top',
            description: 'Adorável top feito à mão em crochê, perfeito para presentear. Feito com fio 100% algodão, seguro para bebês.',
            material: 'Fio 100% Algodão', price: 16.90,
            image: 'static/img/top_800x800.jpeg',
            category: 'tops', stock: 15, is_featured: true, tag: 'NOVO'
        },
        {
            id: 2, name: 'Saia Europeia', slug: 'saia-europeia',
            description: 'Saia europeia feita à mão em crochê com corda de força. Estilo único e artesanal.',
            material: 'Corda de Força', price: 28.50,
            image: 'static/img/saia_800x800.jpg',
            category: 'saias', stock: 20, is_featured: false, tag: null
        },
        {
            id: 3, name: 'Vestido Roubado', slug: 'vestido-roubado',
            description: 'Vestido feito à mão em crochê com lã do carneiro de sacrifício. Peça única e artesanal.',
            material: 'Lã do Carneiro de Sacrifício', price: 32.90,
            image: 'static/img/vestido1_800x800.jpg',
            category: 'vestidos', stock: 8, is_featured: true, tag: null
        },
        {
            id: 4, name: 'Vestido de Iemanjá', slug: 'vestido-de-iemanja',
            description: 'Vestido inspirado em Iemanjá, feito à mão em crochê com algodão orgânico. Elegante e artesanal.',
            material: 'Algodão Orgânico', price: 34.90,
            image: 'static/img/vestido2_800x800.jpg',
            category: 'vestidos', stock: 25, is_featured: true, tag: null
        },
        {
            id: 5, name: 'K', slug: 'k',
            description: 'Peça personalizada feita à mão em crochê com cabelo de morto. Única e artesanal.',
            material: 'Cabelo de Morto', price: 10.99,
            image: 'static/img/k_800x800.png',
            category: 'personalizados', stock: 12, is_featured: true, tag: null
        },
        {
            id: 6, name: 'Top colorido', slug: 'top-colorido',
            description: 'Top colorido feito com fio aquático. Perfeito para o dia a dia com toque artesanal.',
            material: 'Fio Aquático', price: 21.90,
            image: 'static/img/WhatsApp%20Image%202026-02-25%20at%2011.30.09.jpeg',
            category: 'tops', stock: 10, is_featured: true, tag: null
        },
        {
            id: 7, name: 'Bolsa de Crochê', slug: 'bolsa-croche',
            description: 'Bolsa artesanal feita à mão em crochê com fio de algodão natural. Perfeita para o dia a dia.',
            material: 'Fio de Algodão Natural', price: 45.90,
            image: 'img/bolsa.jpeg',
            category: 'acessorios', stock: 0, is_featured: true, tag: 'ESGOTADO'
        }
    ];

    const SEED_CATEGORIES = [
        { slug: 'tops', name: 'Tops', icon: 'checkroom' },
        { slug: 'saias', name: 'Saias', icon: 'styler' },
        { slug: 'vestidos', name: 'Vestidos', icon: 'dress' },
        { slug: 'personalizados', name: 'Personalizados', icon: 'palette' },
        { slug: 'acessorios', name: 'Acessórios', icon: 'shopping_bag' }
    ];

    const SHIPPING_COST = 4.50;
    const FREE_SHIPPING_MIN = 150.00;

    // ---------------------
    // Init / Seed
    // ---------------------
    function init() {
        // Always re-seed products and categories to pick up changes
        localStorage.setItem('croche_products', JSON.stringify(SEED_PRODUCTS));
        localStorage.setItem('croche_categories', JSON.stringify(SEED_CATEGORIES));

        if (!localStorage.getItem('croche_users')) {
            const demoUser = {
                id: 1, name: 'Maria Oliveira', email: 'maria@example.com',
                password: '123456', phone: '+351 912 345 678',
                created_at: new Date().toISOString(),
                addresses: [{ label: 'Casa', street: 'Rua do kauê gostoso, 22', city: 'Gaia', country: 'Portugal', is_default: true }]
            };
            localStorage.setItem('croche_users', JSON.stringify([demoUser]));
        }
        if (!localStorage.getItem('croche_cart')) localStorage.setItem('croche_cart', JSON.stringify([]));
        if (!localStorage.getItem('croche_wishlist')) localStorage.setItem('croche_wishlist', JSON.stringify([]));
        if (!localStorage.getItem('croche_orders')) localStorage.setItem('croche_orders', JSON.stringify([]));
        if (!localStorage.getItem('croche_next_user_id')) localStorage.setItem('croche_next_user_id', '2');
        if (!localStorage.getItem('croche_next_order_id')) localStorage.setItem('croche_next_order_id', '1');
    }

    // ---------------------
    // Helpers
    // ---------------------
    function get(key) { return JSON.parse(localStorage.getItem('croche_' + key) || '[]'); }
    function set(key, val) { localStorage.setItem('croche_' + key, JSON.stringify(val)); }

    // ---------------------
    // Auth
    // ---------------------
    function getCurrentUser() {
        const userId = localStorage.getItem('croche_logged_user');
        if (!userId) return null;
        const users = get('users');
        return users.find(u => u.id === parseInt(userId)) || null;
    }

    function login(email, password) {
        const users = get('users');
        const user = users.find(u => u.email === email.toLowerCase().trim() && u.password === password);
        if (user) {
            localStorage.setItem('croche_logged_user', user.id.toString());
            return { success: true, user };
        }
        return { success: false, error: 'Email ou senha incorretos.' };
    }

    function register(name, email, password) {
        const users = get('users');
        if (users.find(u => u.email === email.toLowerCase().trim())) {
            return { success: false, error: 'Este email já está cadastrado.' };
        }
        const nextId = parseInt(localStorage.getItem('croche_next_user_id'));
        const user = {
            id: nextId, name: name.trim(), email: email.toLowerCase().trim(),
            password, phone: '', created_at: new Date().toISOString(),
            addresses: [{ label: 'Casa', street: 'Rua do kauê gostoso, 22', city: 'Gaia', country: 'Portugal', is_default: true }]
        };
        users.push(user);
        set('users', users);
        localStorage.setItem('croche_next_user_id', (nextId + 1).toString());
        localStorage.setItem('croche_logged_user', user.id.toString());
        return { success: true, user };
    }

    function logout() {
        localStorage.removeItem('croche_logged_user');
    }

    // ---------------------
    // Products
    // ---------------------
    function getProducts() { return get('products'); }
    function getCategories() { return get('categories'); }

    function getFeaturedProducts() {
        const products = getProducts().filter(p => p.is_featured);
        const order = { 1: 0, 3: 1, 5: 2, 7: 3, 6: 4, 4: 5 };
        products.sort((a, b) => (order[a.id] ?? 99) - (order[b.id] ?? 99));
        return products;
    }

    function getFilteredProducts(categorySlug, sort) {
        let products = getProducts();
        if (categorySlug) products = products.filter(p => p.category === categorySlug);
        switch (sort) {
            case 'price_asc': products.sort((a, b) => a.price - b.price); break;
            case 'price_desc': products.sort((a, b) => b.price - a.price); break;
            case 'name': products.sort((a, b) => a.name.localeCompare(b.name)); break;
            default: break; // recent = default order
        }
        return products;
    }

    // ---------------------
    // Cart
    // ---------------------
    function getCart() {
        const user = getCurrentUser();
        if (!user) return [];
        const cart = get('cart');
        const products = getProducts();
        return cart.filter(c => c.user_id === user.id).map(c => {
            const product = products.find(p => p.id === c.product_id);
            return { ...c, product };
        }).filter(c => c.product);
    }

    function getCartCount() {
        return getCart().reduce((sum, item) => sum + item.quantity, 0);
    }

    function addToCart(productId, displayName, displayPrice) {
        const user = getCurrentUser();
        if (!user) return { success: false, needLogin: true };
        const products = getProducts();
        const product = products.find(p => p.id === productId);
        if (!product) return { success: false, error: 'Produto não encontrado' };

        const cart = get('cart');
        const existing = cart.find(c => c.user_id === user.id && c.product_id === productId);
        if (existing) {
            existing.quantity += 1;
            if (displayName) existing.display_name = displayName;
            if (displayPrice) existing.display_price = displayPrice;
        } else {
            const entry = { user_id: user.id, product_id: productId, quantity: 1, id: Date.now() };
            if (displayName) entry.display_name = displayName;
            if (displayPrice) entry.display_price = displayPrice;
            cart.push(entry);
        }
        set('cart', cart);
        const name = displayName || product.name;
        return { success: true, cart_count: getCartCount(), message: name + ' adicionado ao carrinho!' };
    }

    function updateCartItem(productId, quantity) {
        const user = getCurrentUser();
        if (!user) return { success: false };
        let cart = get('cart');
        const idx = cart.findIndex(c => c.product_id === productId && c.user_id === user.id);
        if (idx === -1) return { success: false, error: 'Item não encontrado' };

        if (quantity <= 0) {
            cart.splice(idx, 1);
        } else {
            cart[idx].quantity = quantity;
        }
        set('cart', cart);
        return { success: true };
    }

    function removeFromCart(productId) {
        const user = getCurrentUser();
        if (!user) return { success: false };
        let cart = get('cart');
        cart = cart.filter(c => !(c.product_id === productId && c.user_id === user.id));
        set('cart', cart);
        return { success: true };
    }

    function getCartTotals() {
        const items = getCart().map(i => {
            const price = i.display_price || i.product.price;
            return { ...i, subtotal: price * i.quantity };
        });
        const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
        const shipping = subtotal >= FREE_SHIPPING_MIN ? 0 : (items.length > 0 ? SHIPPING_COST : 0);
        const total = subtotal + shipping;
        const free_shipping_remaining = Math.max(0, FREE_SHIPPING_MIN - subtotal);
        return { items, subtotal, shipping, total, free_shipping_remaining };
    }

    // ---------------------
    // Wishlist
    // ---------------------
    function getWishlist() {
        const user = getCurrentUser();
        if (!user) return [];
        const wishlist = get('wishlist');
        const products = getProducts();
        return wishlist.filter(w => w.user_id === user.id).map(w => {
            const product = products.find(p => p.id === w.product_id);
            if (!product) return null;
            return { ...product, display_name: w.display_name || null, display_price: w.display_price || null };
        }).filter(Boolean);
    }

    function isInWishlist(productId) {
        const user = getCurrentUser();
        if (!user) return false;
        const wishlist = get('wishlist');
        return wishlist.some(w => w.user_id === user.id && w.product_id === productId);
    }

    function toggleWishlist(productId, displayName, displayPrice) {
        const user = getCurrentUser();
        if (!user) return { success: false, needLogin: true };
        const products = getProducts();
        const product = products.find(p => p.id === productId);
        if (!product) return { success: false, error: 'Produto não encontrado' };
        const name = displayName || product.name;

        let wishlist = get('wishlist');
        const idx = wishlist.findIndex(w => w.user_id === user.id && w.product_id === productId);
        if (idx !== -1) {
            wishlist.splice(idx, 1);
            set('wishlist', wishlist);
            return { success: true, action: 'removed', message: name + ' removido dos favoritos' };
        } else {
            const entry = { user_id: user.id, product_id: productId };
            if (displayName) entry.display_name = displayName;
            if (displayPrice) entry.display_price = displayPrice;
            wishlist.push(entry);
            set('wishlist', wishlist);
            return { success: true, action: 'added', message: name + ' adicionado aos favoritos!' };
        }
    }

    // ---------------------
    // Orders
    // ---------------------
    function checkout() {
        const user = getCurrentUser();
        if (!user) return { success: false, needLogin: true };
        const { items, subtotal, shipping, total } = getCartTotals();
        if (!items.length) return { success: false, error: 'Carrinho vazio' };

        const addr = user.addresses && user.addresses.find(a => a.is_default);
        const address_text = addr ? addr.street + ', ' + addr.city : 'Endereço não informado';

        const orderId = parseInt(localStorage.getItem('croche_next_order_id'));
        const order = {
            id: orderId, user_id: user.id, status: 'Pendente',
            subtotal, shipping, total, address_text,
            date: new Date().toISOString(),
            items: items.map(i => ({
                product_id: i.product_id, name: i.display_name || i.product.name,
                quantity: i.quantity, price: i.display_price || i.product.price,
                image: i.product.image
            }))
        };

        const orders = get('orders');
        orders.push(order);
        set('orders', orders);
        localStorage.setItem('croche_next_order_id', (orderId + 1).toString());

        // Clear cart
        let cart = get('cart');
        cart = cart.filter(c => c.user_id !== user.id);
        set('cart', cart);

        return { success: true, order_id: orderId, message: 'Pedido realizado com sucesso! 🎉' };
    }

    function getOrders() {
        const user = getCurrentUser();
        if (!user) return [];
        return get('orders').filter(o => o.user_id === user.id).sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    // ---------------------
    // Newsletter
    // ---------------------
    function subscribeNewsletter(email) {
        if (!email || !email.includes('@')) return { success: false, error: 'Email inválido' };
        let subs = get('newsletter');
        if (subs.includes(email.toLowerCase())) return { success: false, message: 'Este email já está inscrito!' };
        subs.push(email.toLowerCase());
        set('newsletter', subs);
        return { success: true, message: 'Inscrito com sucesso! 🧶' };
    }

    // Init on load
    init();

    return {
        getCurrentUser, login, register, logout,
        getProducts, getCategories, getFeaturedProducts, getFilteredProducts,
        getCart, getCartCount, addToCart, updateCartItem, removeFromCart, getCartTotals,
        getWishlist, isInWishlist, toggleWishlist,
        checkout, getOrders, subscribeNewsletter,
        SHIPPING_COST, FREE_SHIPPING_MIN
    };
})();

// =============================================
// UI HELPERS
// =============================================

function showToast(message, type) {
    type = type || 'success';
    var container = document.getElementById('toast-container');
    if (!container) return;
    var toast = document.createElement('div');
    toast.className = 'toast toast-' + type;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(function () { toast.classList.add('show'); }, 50);
    setTimeout(function () {
        toast.classList.remove('show');
        setTimeout(function () { toast.remove(); }, 300);
    }, 3000);
}

function parsePriceFromText(text) {
    if (!text) return null;
    var cleaned = text.replace(/[^\d,\.]/g, '').trim();
    cleaned = cleaned.replace(',', '.');
    var val = parseFloat(cleaned);
    return isNaN(val) ? null : val;
}

function readCardInfo(el) {
    if (!el || !(el instanceof HTMLElement)) return { name: null, price: null };
    var card = el.closest('[data-product-id]');
    if (!card) return { name: null, price: null };
    var titleEl = card.querySelector('h3, h4, h5');
    var name = titleEl ? titleEl.textContent.trim() : null;
    var price = null;
    var allPs = card.querySelectorAll('p');
    for (var i = 0; i < allPs.length; i++) {
        var txt = allPs[i].textContent.trim();
        if (/[€]|R\$/.test(txt)) {
            price = parsePriceFromText(txt);
            break;
        }
    }
    return { name: name, price: price };
}

function addToCart(productId, btnEl) {
    var info = { name: null, price: null };
    if (btnEl && btnEl instanceof HTMLElement) {
        info = readCardInfo(btnEl);
    } else if (typeof event !== 'undefined' && event && event.target) {
        info = readCardInfo(event.target);
    }
    var result = Store.addToCart(productId, info.name, info.price);
    if (result.needLogin) { window.location.href = 'login.html'; return; }
    if (result.success) {
        showToast(result.message, 'success');
        updateCartBadge(result.cart_count);
    } else {
        showToast(result.error || 'Erro ao adicionar', 'error');
    }
}

function toggleWishlistBtn(productId, btn) {
    var info = readCardInfo(btn);
    var result = Store.toggleWishlist(productId, info.name, info.price);
    if (result.needLogin) { window.location.href = 'login.html'; return; }
    if (result.success) {
        showToast(result.message, 'success');
        var icon = btn.querySelector('.material-symbols-outlined');
        if (result.action === 'added') {
            icon.style.fontVariationSettings = "'FILL' 1";
            btn.classList.add('text-primary');
        } else {
            icon.style.fontVariationSettings = "'FILL' 0";
            btn.classList.remove('text-primary');
        }
    }
}

function updateCartBadge(count) {
    var badges = document.querySelectorAll('.cart-badge');
    badges.forEach(function (badge) {
        if (count > 0) {
            badge.textContent = count;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    });
}

function renderNav(activePage) {
    var user = Store.getCurrentUser();
    var cartCount = Store.getCartCount();
    var nav = document.getElementById('bottom-nav');
    if (!nav) return;

    var pages = [
        { page: 'home', href: 'index.html', icon: 'home', label: 'Início' },
        { page: 'shop', href: 'loja.html', icon: 'storefront', label: 'Loja' },
        { page: 'cart', href: 'carrinho.html', icon: 'shopping_bag', label: 'Carrinho', badge: true },
        { page: 'profile', href: user ? 'perfil.html' : 'login.html', icon: 'person', label: 'Perfil' }
    ];

    var html = '<div class="flex items-center justify-around px-2 pb-3 pt-3">';
    pages.forEach(function (p) {
        var active = activePage === p.page;
        html += '<a class="group flex flex-1 flex-col items-center justify-center gap-1 ' +
            (active ? 'text-primary' : 'text-text-muted dark:text-slate-400') + '" href="' + p.href + '">';
        html += '<div class="flex h-8 items-center justify-center ' + (active ? 'rounded-full px-4 bg-primary/10' : '') + ' relative">';
        html += '<span class="material-symbols-outlined" ' + (active ? 'style="font-variation-settings: \'FILL\' 1;"' : '') + '>' + p.icon + '</span>';
        if (p.badge) {
            html += '<span class="cart-badge absolute -top-1 -right-0 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white ' +
                (cartCount > 0 ? '' : 'hidden') + '">' + cartCount + '</span>';
        }
        html += '</div>';
        html += '<span class="text-[10px] font-' + (active ? 'bold' : 'medium') + '">' + p.label + '</span>';
        html += '</a>';
    });
    html += '</div>';
    nav.innerHTML = html;
}
