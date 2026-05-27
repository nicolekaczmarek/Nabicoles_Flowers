const cart = JSON.parse(localStorage.getItem('nabicoles_cart') || '{}');

function saveCart() {
  localStorage.setItem('nabicoles_cart', JSON.stringify(cart));
}

function toggleCart() {
  document.getElementById('cartDrawer').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
}

function selectVariant(btn, productId) {
  const picker = document.getElementById('variants-' + productId);
  picker.querySelectorAll('.variant-dot').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('varlabel-' + productId).textContent = btn.dataset.label;
}

function getSelectedVariant(productId) {
  const picker = document.getElementById('variants-' + productId);
  if (!picker) return null;
  const selected = picker.querySelector('.variant-dot.selected');
  return selected ? selected.dataset.label : null;
}

function addToCart(id, name, price, hasVariants) {
  let variant = null;
  if (hasVariants) variant = getSelectedVariant(id);
  const key = variant ? id + '_' + variant : String(id);
  const label = variant ? name + ' (' + variant + ')' : name;
  if (cart[key]) {
    cart[key].qty += 1;
  } else {
    cart[key] = { id, key, name: label, price, qty: 1 };
  }
  saveCart();
  renderCart();
  // Drawer kurz aufblinken
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
}

function changeQty(key, delta) {
  if (!cart[key]) return;
  cart[key].qty += delta;
  if (cart[key].qty <= 0) delete cart[key];
  saveCart();
  renderCart();
}

function renderCart() {
  const items = Object.values(cart);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  // Nav Badge
  const badge = document.getElementById('navCartCount');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }

  // Drawer
  const drawerItems = document.getElementById('cartDrawerItems');
  const drawerFooter = document.getElementById('cartDrawerFooter');
  const drawerTotal = document.getElementById('cartDrawerTotal');

  if (drawerItems) {
    if (items.length === 0) {
      drawerItems.innerHTML = '<p class="cart-empty-msg">Ihr Warenkorb ist leer.</p>';
      if (drawerFooter) drawerFooter.style.display = 'none';
    } else {
      drawerItems.innerHTML = items.map(item => `
        <div class="cart-drawer-item">
          <span class="cart-drawer-item-name">${item.name}</span>
          <span class="cart-drawer-item-qty">
            <button class="cart-qty-btn" onclick="changeQty('${item.key}', -1)">−</button>
            <span>${item.qty}</span>
            <button class="cart-qty-btn" onclick="changeQty('${item.key}', +1)">+</button>
          </span>
          <span class="cart-drawer-item-price">${(item.price * item.qty).toFixed(2)} €</span>
        </div>`).join('');
      if (drawerFooter) drawerFooter.style.display = 'block';
      if (drawerTotal) drawerTotal.textContent = total.toFixed(2) + ' €';
    }
  }

  // Shop-Seite Warenkorb (falls vorhanden)
  const section = document.getElementById('cartSection');
  const itemsDiv = document.getElementById('cartItems');
  const totalSpan = document.getElementById('cartTotal');
  const input = document.getElementById('cartItemsInput');
  if (section) {
    if (items.length === 0) {
      section.style.display = 'none';
    } else {
      section.style.display = 'block';
      let html = '';
      const payload = [];
      items.forEach(item => {
        payload.push({ id: item.id, qty: item.qty, variant: item.name });
        html += `<div class="cart-item">
          <span class="cart-item-name">${item.name}</span>
          <span class="cart-item-qty">
            <button class="cart-qty-btn" onclick="changeQty('${item.key}', -1)">−</button>
            <span>${item.qty}</span>
            <button class="cart-qty-btn" onclick="changeQty('${item.key}', +1)">+</button>
          </span>
          <span class="cart-item-price">${(item.price * item.qty).toFixed(2)} €</span>
        </div>`;
      });
      if (itemsDiv) itemsDiv.innerHTML = html;
      if (totalSpan) totalSpan.textContent = total.toFixed(2) + ' €';
      if (input) input.value = JSON.stringify(payload);
    }
  }
}

// Category filter
document.addEventListener('DOMContentLoaded', function() {
  const btns = document.querySelectorAll('.cat-btn');
  const cards = document.querySelectorAll('.product-card');
  btns.forEach(function(btn) {
    btn.addEventListener('click', function() {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.cat;
      cards.forEach(card => {
        if (cat === ALL_LABEL) {
          card.style.display = '';
        } else {
          card.style.display = (card.dataset.catDe === cat || card.dataset.catEn === cat) ? '' : 'none';
        }
      });
    });
  });
  renderCart();

  // Wenn Warenkorb-Items vorhanden: direkt zum Checkout scrollen
  if (Object.keys(cart).length > 0) {
    const section = document.getElementById('cartSection');
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const checkoutForm = document.getElementById('checkoutForm');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', function() {
      localStorage.removeItem('nabicoles_cart');
    });
  }
});