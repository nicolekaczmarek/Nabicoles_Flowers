// Option cards — highlight on click (radio + checkbox)
document.addEventListener('DOMContentLoaded', function() {
  document.querySelectorAll('.option-card').forEach(function(card) {
    const input = card.querySelector('input');
    if (!input) return;

    // Sync initial state
    if (input.checked) card.classList.add('selected');

    card.addEventListener('click', function() {
      if (input.type === 'radio') {
        // Deselect siblings in same group
        const name = input.name;
        document.querySelectorAll(`input[name="${name}"]`).forEach(function(i) {
          const parent = i.closest('.option-card');
          if (parent) parent.classList.remove('selected');
        });
        input.checked = true;
        card.classList.add('selected');
      } else {
        input.checked = !input.checked;
        card.classList.toggle('selected', input.checked);
      }
    });
  });
});
