// Demo handler for the Talk to sales form.
// It checks the fields with the browser's built-in validation and shows a
// confirmation message. Replace this with a request to your own endpoint.
(function () {
  document.querySelectorAll('[data-demo-form]').forEach(function (form) {
    var status = form.querySelector('[data-form-status]');
    var nameField = form.elements.name;

    // "required" accepts a name made of spaces only.
    function checkName() {
      var blank = nameField.value !== '' && nameField.value.trim() === '';
      nameField.setCustomValidity(blank ? 'Enter your full name.' : '');
    }

    form.addEventListener('input', function () {
      checkName();
      // The confirmation belongs to the request already sent.
      if (status) status.textContent = '';
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      checkName();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      var name = nameField.value.trim().split(/\s+/)[0];
      if (status) {
        status.textContent = 'Thanks ' + name + ', a specialist will reply within one business day.';
      }
      form.reset();
    });
  });
})();
