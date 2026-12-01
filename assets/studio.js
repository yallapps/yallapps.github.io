// YallApps — header, mobile menu and live release data read from the public manifests
// (<app>/latest.json, then <app>/beta.json). No cookie, no storage, no third-party request.
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var lang = (root.getAttribute('lang') || 'en').slice(0, 2);
  var T = {
    en: { locale: 'en-GB', version: 'Version ', released: 'Released ', live: 'Available', beta: 'Public beta', soon: 'Coming soon' },
    fr: { locale: 'fr-FR', version: 'Version ', released: 'Publiée le ', live: 'Disponible', beta: 'Bêta publique', soon: 'Bientôt' },
    ar: { locale: 'ar', version: 'الإصدار ', released: 'نُشر في ', live: 'متاح', beta: 'نسخة تجريبية عامة', soon: 'قريبًا' }
  }[lang];

  function all(selector, fn) {
    document.querySelectorAll(selector).forEach(fn);
  }

  function formatDate(iso) {
    var d = new Date(iso);
    return isNaN(d.getTime()) ? '' : d.toLocaleDateString(T.locale, { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function getJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      if (r.status === 404) return null;
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  // Stable release first, then the public beta. Resolves to { state: 'live' | 'beta' | 'soon', manifest }.
  function release(base) {
    return getJson(base + '/latest.json')
      .then(function (m) {
        if (m && m.assets) return { state: 'live', manifest: m };
        return getJson(base + '/beta.json').then(function (b) {
          return b && b.assets ? { state: 'beta', manifest: b } : { state: 'soon' };
        });
      })
      .catch(function () {
        return { state: 'soon' };
      });
  }

  function applyPage(r) {
    var m = r.manifest;
    root.setAttribute('data-release-state', r.state);
    all('[data-when]', function (el) {
      el.hidden = el.getAttribute('data-when').split(' ').indexOf(r.state) < 0;
    });
    if (!m) return;
    all('[data-version]', function (el) {
      el.textContent = T.version + m.version;
    });
    all('[data-published]', function (el) {
      var t = formatDate(m.published);
      el.textContent = t ? T.released + t : '';
    });
    all('[data-asset]', function (el) {
      var a = m.assets[el.getAttribute('data-asset')];
      if (a) {
        el.setAttribute('href', a.url);
        el.removeAttribute('aria-disabled');
      } else if (el.closest('.file')) {
        el.closest('.file').hidden = true;
      }
    });
    all('[data-sha]', function (el) {
      var a = m.assets[el.getAttribute('data-sha')];
      el.textContent = a ? a.sha256 : '';
    });
    all('[data-release-link]', function (el) {
      if (m.releaseUrl) el.setAttribute('href', m.releaseUrl);
    });
  }

  // Home tiles: a status badge per app.
  function applyBadge(el, r) {
    el.className = 'badge ' + r.state;
    el.textContent = r.state === 'soon' ? T.soon : (r.state === 'live' ? T.live : T.beta) + ' · ' + r.manifest.version;
    el.hidden = false;
  }

  document.addEventListener('DOMContentLoaded', function () {
    var header = document.querySelector('.site-header');
    function onScroll() {
      if (header) header.classList.toggle('scrolled', window.scrollY > 8);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    var toggle = document.querySelector('.menu-toggle');
    var nav = document.getElementById('nav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = nav.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
      });
    }

    all('[data-year]', function (el) {
      el.textContent = String(new Date().getFullYear());
    });

    var host = document.querySelector('[data-release]');
    if (host) release(host.getAttribute('data-release')).then(applyPage);

    all('[data-status]', function (el) {
      release(el.getAttribute('data-status')).then(function (r) {
        applyBadge(el, r);
      });
    });
  });
})();
