// Gallery behaviour: scale previews, copy code, filter by tag.
(function () {
  var status = document.getElementById('g-status');
  var sources = {};

  try {
    sources = JSON.parse(document.getElementById('g-sources').textContent);
  } catch (error) {
    sources = {};
  }

  function announce(message) {
    if (!status) return;
    status.textContent = '';
    // A short delay makes repeated messages announce again.
    window.setTimeout(function () {
      status.textContent = message;
    }, 50);
  }

  // Scale each 1280px wide preview to fit its card.
  var frames = document.querySelectorAll('.g-frame');
  function scale(frame) {
    frame.style.setProperty('--g-scale', String(frame.clientWidth / 1280));
  }
  if ('ResizeObserver' in window) {
    var observer = new ResizeObserver(function (entries) {
      entries.forEach(function (entry) {
        scale(entry.target);
      });
    });
    frames.forEach(function (frame) {
      observer.observe(frame);
    });
  } else {
    frames.forEach(scale);
  }

  // Copy buttons
  function fallbackCopy(text) {
    var area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok ? Promise.resolve() : Promise.reject(new Error('Copy failed'));
  }

  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return fallbackCopy(text);
      });
    }
    return fallbackCopy(text);
  }

  var labels = { html: 'HTML', css: 'CSS', js: 'JS' };

  document.addEventListener('click', function (event) {
    var button = event.target.closest('.g-copy');
    if (!button) return;

    var item = sources[button.dataset.slug] || {};
    var text = item[button.dataset.part];
    var name = button.closest('article').querySelector('.g-name').textContent;
    var label = labels[button.dataset.part];
    if (!text) return;

    copy(text).then(
      function () {
        button.classList.add('is-done');
        button.firstChild.textContent = 'Copied ' + label;
        announce(label + ' for ' + name + ' copied to the clipboard.');
        window.setTimeout(function () {
          button.classList.remove('is-done');
          button.firstChild.textContent = 'Copy ' + label;
        }, 2000);
      },
      function () {
        announce('Could not copy. Open the full page and copy the code from the source instead.');
      }
    );
  });

  // Tag filter
  var filters = document.querySelectorAll('.g-filter');
  var cards = document.querySelectorAll('.g-card');

  filters.forEach(function (filter) {
    filter.addEventListener('click', function () {
      var tag = filter.dataset.tag;
      var shown = 0;

      filters.forEach(function (other) {
        other.setAttribute('aria-pressed', String(other === filter));
      });
      cards.forEach(function (card) {
        var match = !tag || card.dataset.tags.split('|').indexOf(tag) !== -1;
        card.hidden = !match;
        if (match) shown += 1;
      });

      announce(tag ? 'Showing ' + shown + ' designs tagged ' + tag + '.' : 'Showing all ' + shown + ' designs.');
    });
  });
})();
