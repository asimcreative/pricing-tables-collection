// PKR / USD currency switch.
// Each price element carries data-pkr and data-usd with plain numbers.
// Add more currencies by adding a radio, a data attribute and a formats entry.
(function () {
  var formats = {
    PKR: new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }),
    USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
  };

  var names = {
    PKR: 'Pakistani rupees',
    USD: 'US dollars'
  };

  document.querySelectorAll('.pt-cur').forEach(function (table) {
    var fieldset = table.querySelector('.pt-cur__switch');
    var status = table.querySelector('[data-currency-status]');
    if (!fieldset) return;

    function render(currency, announce) {
      var key = currency.toLowerCase();
      table.dataset.currency = currency;
      table.querySelectorAll('[data-pkr][data-usd]').forEach(function (el) {
        var value = Number(el.dataset[key]);
        if (!Number.isNaN(value)) el.textContent = formats[currency].format(value);
      });

      if (announce) {
        table.classList.remove('is-changing');
        void table.offsetWidth;
        table.classList.add('is-changing');
        if (status) status.textContent = 'Prices now shown in ' + names[currency] + '.';
      }
    }

    fieldset.hidden = false;
    fieldset.addEventListener('change', function (event) {
      if (event.target.name === 'pt-cur-currency') render(event.target.value, true);
    });

    var checked = fieldset.querySelector('input:checked');
    render(checked ? checked.value : 'PKR', false);
  });
})();
