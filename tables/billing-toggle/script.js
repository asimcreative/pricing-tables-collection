// Monthly / yearly billing toggle.
// Every element with data-monthly and data-yearly inside .pt-bill gets its text
// swapped when the period changes. Monthly prices are in the HTML, so the table
// still works if this script never runs.
(function () {
  document.querySelectorAll('.pt-bill').forEach(function (table) {
    var toggle = table.querySelector('.pt-bill__switch');
    var status = table.querySelector('[data-billing-status]');
    if (!toggle) return;

    var messages = {
      monthly: 'Showing monthly prices.',
      yearly: 'Showing yearly prices, billed once a year. You save 20 percent.'
    };

    function apply(period, announce) {
      table.dataset.billing = period;
      table.querySelectorAll('[data-monthly][data-yearly]').forEach(function (el) {
        el.textContent = el.dataset[period];
      });

      if (announce) {
        table.classList.remove('is-switching');
        // Force a reflow so the animation can replay on every change.
        void table.offsetWidth;
        table.classList.add('is-switching');
        if (status) status.textContent = messages[period];
      }
    }

    toggle.hidden = false;
    toggle.addEventListener('change', function (event) {
      if (event.target.matches('input[type="radio"]')) {
        apply(event.target.value, true);
      }
    });

    var checked = toggle.querySelector('input:checked');
    apply(checked ? checked.value : 'monthly', false);
  });
})();
