// Globaler Warenkorb — wird auf allen Seiten geladen

function getCart() {
  return JSON.parse(localStorage.getItem('nabicoles_cart') || '{}');
}

function toggleCart() {
  document.getElementById('cartDrawer').classList.toggle('open');
  document.getElementById('cartOverlay').classList.toggle('open');
}

function changeQty(key, delta) {
  const cart = getCart();
  if (!cart[key]) return;
  cart[key].qty += delta;
  if (cart[key].qty <= 0) delete cart[key];
  localStorage.setItem('nabicoles_cart', JSON.stringify(cart));
  renderCartDrawer();
}

function renderCartDrawer() {
  const cart = getCart();
  const items = Object.values(cart);
  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);

  // Badge
  const badge = document.getElementById('navCartCount');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }

  // Drawer
  const drawerItems = document.getElementById('cartDrawerItems');
  const drawerFooter = document.getElementById('cartDrawerFooter');
  const drawerTotal = document.getElementById('cartDrawerTotal');

  if (!drawerItems) return;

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

document.addEventListener('DOMContentLoaded', renderCartDrawer);