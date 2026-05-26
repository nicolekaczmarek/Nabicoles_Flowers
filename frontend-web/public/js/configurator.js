document.addEventListener('DOMContentLoaded', function () {

  // ── Grundpreis (kleinste Strauß-Größe = Basis) ──────────────────────────
  const BASE_PRICE = 19.90;

  // ── Preisanzeige ─────────────────────────────────────────────────────────
  function calcTotal() {
    let total = BASE_PRICE;

    document.querySelectorAll('.option-card').forEach(function (card) {
      const input = card.querySelector('input');
      if (!input || !input.checked) return;
      const priceEl = card.querySelector('.option-price');
      if (!priceEl) return;
      const text = priceEl.textContent.replace(',', '.').replace(/[^0-9.]/g, '');
      const val = parseFloat(text);
      if (!isNaN(val)) total += val;
    });

    const totalEl = document.getElementById('totalPrice');
    if (totalEl) totalEl.textContent = total.toFixed(2).replace('.', ',') + ' €';
  }

  // ── Option cards — highlight on click ────────────────────────────────────
  document.querySelectorAll('.option-card').forEach(function (card) {
    const input = card.querySelector('input');
    if (!input) return;

    if (input.checked) card.classList.add('selected');

    card.addEventListener('click', function () {
      if (input.type === 'radio') {
        document.querySelectorAll(`input[name="${input.name}"]`).forEach(function (i) {
          const parent = i.closest('.option-card');
          if (parent) parent.classList.remove('selected');
        });
        input.checked = true;
        card.classList.add('selected');
      } else {
        input.checked = !input.checked;
        card.classList.toggle('selected', input.checked);
      }
      calcTotal();
    });
  });

  calcTotal();
});