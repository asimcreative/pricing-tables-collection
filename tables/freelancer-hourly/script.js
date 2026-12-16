// Hourly project estimator.
// Rates come from the radio values (per hour) and an optional data-min-hours.
// The <output> element is a polite live region, so the new total is announced.
(function () {
  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  document.querySelectorAll('[data-estimator]').forEach(function (panel) {
    var hours = panel.querySelector('input[type="range"]');
    var total = panel.querySelector('output');
    var breakdown = panel.querySelector('[data-breakdown]');
    var fallback = panel.parentElement.querySelector('[data-estimator-fallback]');

    function update() {
      var rate = panel.querySelector('input[type="radio"]:checked');
      var minHours = Number(rate.dataset.minHours || 0);

      if (Number(hours.value) < minHours) hours.value = minHours;

      var count = Number(hours.value);
      hours.setAttribute('aria-valuetext', count + ' hours');
      total.value = money.format(count * Number(rate.value));
      breakdown.textContent = count + ' hours at the ' + rate.dataset.label + ' rate';
    }

    panel.hidden = false;
    if (fallback) fallback.hidden = true;

    panel.addEventListener('input', update);
    panel.addEventListener('change', update);
    update();
  });
})();
