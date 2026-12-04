document.addEventListener('DOMContentLoaded', () => {
    /* ================= MOBILE NAVIGATION ================= */
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    menuToggle.addEventListener('click', () => {
        navMenu.classList.toggle('open');
    });

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
        });
    });

    /* ================= SIZE SELECTOR ================= */
    const sizeSelectors = document.querySelectorAll('.size-selector');
    sizeSelectors.forEach(selector => {
        const buttons = selector.querySelectorAll('.size-btn');
        buttons.forEach(btn => {
            btn.addEventListener('click', () => {
                buttons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });
    });

    /* ================= TOAST NOTIFICATION ================= */
    const toast = document.getElementById('toast');
    let toastTimer;

    function showToast(message) {
        clearTimeout(toastTimer);
        toast.textContent = message;
        toast.classList.add('show');
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2600);
    }

    /* ================= COPY PROMO CODE ================= */
    const copyPromoBtn = document.getElementById('copy-promo-btn');
    copyPromoBtn.addEventListener('click', () => {
        const promoCode = 'NORTH10';
        if (navigator.clipboard) {
            navigator.clipboard.writeText(promoCode);
        }
        showToast(`คัดลอกโค้ดส่วนลด "${promoCode}" เรียบร้อยแล้ว`);
    });

    /* ================= SHOPPING CART & PROMOTION (2 ITEMS = 10% OFF) ================= */
    let cart = [];

    const openCartBtn = document.getElementById('open-cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');
    const cartOverlay = document.getElementById('cart-overlay');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCountEl = document.getElementById('cart-count');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const discountRowEl = document.getElementById('discount-row');
    const cartDiscountEl = document.getElementById('cart-discount');
    const cartTotalEl = document.getElementById('cart-total');
    const cartPromoNotice = document.getElementById('cart-promo-notice');
    const checkoutBtn = document.getElementById('checkout-btn');

    function openCart() {
        cartDrawer.classList.add('open');
        cartOverlay.classList.add('open');
        cartDrawer.setAttribute('aria-hidden', 'false');
    }

    function closeCart() {
        cartDrawer.classList.remove('open');
        cartOverlay.classList.remove('open');
        cartDrawer.setAttribute('aria-hidden', 'true');
    }

    openCartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);

    // เพิ่มสินค้าลงตะกร้า
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');
    addToCartButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const name = btn.dataset.name;
            const price = Number(btn.dataset.price);
            const img = btn.dataset.img;

            // ดึงไซส์ที่เลือกอยู่จากการ์ดสินค้านั้น
            const card = btn.closest('.product-card');
            const activeSizeBtn = card.querySelector('.size-btn.active');
            const size = activeSizeBtn ? activeSizeBtn.dataset.size : 'M';

            const existingItem = cart.find(item => item.id === id && item.size === size);
            if (existingItem) {
                existingItem.qty += 1;
            } else {
                cart.push({ id, name, price, img, size, qty: 1 });
            }

            renderCart();
            showToast(`เพิ่ม ${name} (ไซส์ ${size}) ลงตะกร้าแล้ว`);
        });
    });

    function updateQty(index, delta) {
        cart[index].qty += delta;
        if (cart[index].qty <= 0) {
            cart.splice(index, 1);
        }
        renderCart();
    }

    function removeItem(index) {
        cart.splice(index, 1);
        renderCart();
    }

    function renderCart() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

        cartCountEl.textContent = totalQty;

        // ตรวจสอบเงื่อนไขโปรโมชั่น: ซื้อครบ 2 ชิ้น รับส่วนลดทันที 10%
        let discount = 0;
        if (totalQty >= 2) {
            discount = Math.round(subtotal * 0.10);
            cartPromoNotice.textContent = 'ยินดีด้วย! คุณได้รับส่วนลด 10% (ซื้อครบ 2 ชิ้น)';
            cartPromoNotice.classList.add('active-promo');
            discountRowEl.style.display = 'flex';
        } else {
            const remaining = 2 - totalQty;
            cartPromoNotice.textContent = `ซื้อเพิ่มอีก ${remaining} ชิ้น เพื่อรับส่วนลดทันที 10%!`;
            cartPromoNotice.classList.remove('active-promo');
            discountRowEl.style.display = 'none';
        }

        const total = subtotal - discount;

        cartSubtotalEl.textContent = `${subtotal.toLocaleString()} บาท`;
        cartDiscountEl.textContent = `-${discount.toLocaleString()} บาท`;
        cartTotalEl.textContent = `${total.toLocaleString()} บาท`;

        if (cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">ยังไม่มีสินค้าในตะกร้า</p>';
            return;
        }

        cartItemsContainer.innerHTML = cart.map((item, idx) => `
            <div class="cart-item">
                <img src="${item.img}" alt="${item.name}" class="cart-item-img">
                <div class="cart-item-details">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-meta">ไซส์: ${item.size} | ${item.price} บาท</div>
                    <div class="cart-item-controls">
                        <div class="qty-box">
                            <button type="button" class="qty-btn" data-action="dec" data-idx="${idx}">-</button>
                            <span class="qty-val">${item.qty}</span>
                            <button type="button" class="qty-btn" data-action="inc" data-idx="${idx}">+</button>
                        </div>
                        <button type="button" class="remove-item-btn" data-idx="${idx}">ลบ</button>
                    </div>
                </div>
            </div>
        `).join('');

        // ผูก Event ปุ่มเพิ่ม/ลด/ลบ ในตะกร้า
        cartItemsContainer.querySelectorAll('.qty-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = Number(btn.dataset.idx);
                const delta = btn.dataset.action === 'inc' ? 1 : -1;
                updateQty(idx, delta);
            });
        });

        cartItemsContainer.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                removeItem(Number(btn.dataset.idx));
            });
        });
    }

    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            showToast('กรุณาเลือกสินค้าลงตะกร้าก่อนสั่งซื้อ');
            return;
        }
        const totalText = cartTotalEl.textContent;
        alert(`ขอบคุณที่สั่งซื้อสินค้ากับ NORTH LANE!\nยอดชำระสุทธิ: ${totalText}\nทีมงานจะติดต่อกลับเพื่อยืนยันคำสั่งซื้อโดยเร็วที่สุด`);
        cart = [];
        renderCart();
        closeCart();
    });

    renderCart();
});