(function() {
  'use strict';

  // Короткие хелперы
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  // ===== ЭЛЕМЕНТЫ =====
  var burger      = $('#burger');
  var mobileNav   = $('#mobileNav');
  var modalOverlay = $('#modalOverlay');
  var bookingForm = $('#bookingForm');
  var modalContent = $('#modalContent');
  var siteHeader  = $('#siteHeader');

  // ===== МОБИЛЬНОЕ МЕНЮ =====
  function openMenu() {
    if (!burger || !mobileNav) return;
    burger.classList.add('active');
    mobileNav.classList.add('open');
    document.body.classList.add('no-scroll');
  }
  function closeMenu() {
    if (!burger || !mobileNav) return;
    burger.classList.remove('active');
    mobileNav.classList.remove('open');
    if (!modalOverlay || !modalOverlay.classList.contains('open')) {
      document.body.classList.remove('no-scroll');
    }
  }
  if (burger) {
    burger.addEventListener('click', function() {
      if (mobileNav.classList.contains('open')) closeMenu();
      else openMenu();
    });
  }
  $$('[data-close-menu]').forEach(function(el) {
    el.addEventListener('click', closeMenu);
  });

  // ===== МОДАЛЬНОЕ ОКНО =====
  function openModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.add('open');
    document.body.classList.add('no-scroll');
  }
  function closeModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove('open');
    if (!mobileNav || !mobileNav.classList.contains('open')) {
      document.body.classList.remove('no-scroll');
    }
  }
  $$('[data-open-modal]').forEach(function(btn) {
    btn.addEventListener('click', openModal);
  });
  $$('[data-close-modal]').forEach(function(btn) {
    btn.addEventListener('click', closeModal);
  });
  if (modalOverlay) {
    modalOverlay.addEventListener('click', function(e) {
      if (e.target === modalOverlay) closeModal();
    });
  }
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('open')) {
      closeModal();
    }
  });

  // ===== ФОРМА ЗАПИСИ =====
  if (bookingForm) {
    bookingForm.addEventListener('submit', function(e) {
      e.preventDefault();
      var name = ($('#name') && $('#name').value.trim()) || '';
      var phone = ($('#phone') && $('#phone').value.trim()) || '';
      if (!phone) {
        if ($('#phone')) $('#phone').focus();
        return;
      }
      if (modalContent) {
        modalContent.innerHTML =
          '<div class="success-block">' +
            '<div class="check">✓</div>' +
            '<h4>Заявка принята!</h4>' +
            '<p>Спасибо, ' + (name || 'друг') + '! Мы перезвоним в ближайшее время.</p>' +
            '<button class="btn btn-gold" id="successClose">Закрыть</button>' +
          '</div>';
        var successClose = $('#successClose');
        if (successClose) successClose.addEventListener('click', closeModal);
      }
    });
  }

  // ===== КАЛЬКУЛЯТОР =====
  var calcTypes    = $$('.calc-type');
  var calcServices = $$('.calc-service');
  var calcSumEl    = $('#calcSum');
  var calcNoteEl   = $('#calcNote');
  var currentCoef = 1;
  var currentTypeName = 'Седан';

  function recalc() {
    if (!calcSumEl) return;
    var sum = 0;
    var names = [];
    calcServices.forEach(function(label) {
      var input = label.querySelector('input[type="checkbox"]');
      var price = parseInt(label.getAttribute('data-price'), 10) || 0;
      var isChecked = input && input.checked;
      if (isChecked) {
        label.classList.add('checked');
        sum += price;
        var nameEl = label.querySelector('.s-name');
        if (nameEl) names.push(nameEl.textContent);
      } else {
        label.classList.remove('checked');
      }
    });
    var total = Math.round(sum * currentCoef);
    calcSumEl.textContent = total.toLocaleString('ru-RU');
    if (calcNoteEl) {
      var parts = [];
      if (names.length) {
        parts.push(names.slice(0, 2).join(', ') + (names.length > 2 ? ' и др.' : ''));
      } else {
        parts.push('Услуги не выбраны');
      }
      parts.push(currentTypeName);
      calcNoteEl.textContent = parts.join(' · ');
    }
  }

  calcTypes.forEach(function(btn) {
    btn.addEventListener('click', function() {
      calcTypes.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentCoef = parseFloat(btn.getAttribute('data-coef')) || 1;
      currentTypeName = btn.getAttribute('data-name') || 'Седан';
      recalc();
    });
  });

  calcServices.forEach(function(label) {
    var input = label.querySelector('input[type="checkbox"]');
    if (input) {
      input.addEventListener('change', recalc);
    }
  });

  recalc();

  // ===== BEFORE/AFTER =====
  var baRange  = $('#baRange');
  var baAfter  = $('#baAfter');
  var baHandle = $('#baHandle');
  var baContainer = $('#baContainer');

  function updateBA(value) {
    var v = Math.max(0, Math.min(100, parseInt(value, 10) || 0));
    if (baAfter) baAfter.style.clipPath = 'inset(0 0 0 ' + v + '%)';
    if (baHandle) baHandle.style.left = v + '%';
  }

  if (baRange) {
    baRange.addEventListener('input', function(e) { updateBA(e.target.value); });
  }

  if (baContainer && baRange) {
    baContainer.addEventListener('click', function(e) {
      if (e.target === baRange) return;
      var rect = baContainer.getBoundingClientRect();
      var x = ((e.clientX - rect.left) / rect.width) * 100;
      baRange.value = Math.max(0, Math.min(100, x));
      updateBA(baRange.value);
    });
  }

  // ===== ШАПКА ПРИ СКРОЛЛЕ =====
  if (siteHeader) {
    function onScroll() {
      if (window.scrollY > 40) siteHeader.classList.add('scrolled');
      else siteHeader.classList.remove('scrolled');
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ===== ПЛАВНЫЙ СКРОЛЛ К ЯКОРЯМ =====
  $$('a[href^="#"]').forEach(function(link) {
    link.addEventListener('click', function(e) {
      var id = link.getAttribute('href');
      if (!id || id === '#' || id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var y = target.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });

  console.log('%c AURUM SPA ✓ site loaded', 'color:#d4af37;font-weight:bold');

})();
