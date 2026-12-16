// Demo handler for the Talk to sales form.
// It checks the fields with the browser's built-in validation and shows a
// confirmation message. Replace this with a request to your own endpoint.
(function () {
  document.querySelectorAll('[data-demo-form]').forEach(function (form) {
    var status = form.querySelector('[data-form-status]');

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var name = form.elements.name.value.trim().split(' ')[0];
      if (status) {
        status.textContent = 'Thanks ' + name + ', a specialist will reply within one business day.';
      }
      form.reset();
    });
  });
})();
