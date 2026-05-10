/**
 * IJEN PLATEAU — app.js
 * OOP Architecture: Each UI feature is a dedicated class.
 * Entry point: IjenApp orchestrates all modules.
 */

'use strict';

/* ============================================================
   CLASS: NavController
   Handles sticky navbar scroll behavior + hamburger menu
   ============================================================ */
class NavController {
  constructor(navSelector, hamburgerSelector, linksSelector) {
    this.navbar       = document.getElementById(navSelector);
    this.hamburger    = document.getElementById(hamburgerSelector);
    this.navLinks     = document.querySelector(linksSelector);
    this.scrollThresh = 60;
    this._isOpen      = false;

    if (!this.navbar) return;
    this._bindEvents();
    this._onScroll();  // Run once on init
  }

  _bindEvents() {
    window.addEventListener('scroll', () => this._onScroll(), { passive: true });

    if (this.hamburger && this.navLinks) {
      this.hamburger.addEventListener('click', () => this._toggleMenu());
    }

    // Close menu when a nav link is clicked
    if (this.navLinks) {
      this.navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => this._closeMenu());
      });
    }

    // Close on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this._isOpen) this._closeMenu();
    });
  }

  _onScroll() {
    const scrolled = window.scrollY > this.scrollThresh;
    this.navbar.classList.toggle('scrolled', scrolled);
  }

  _toggleMenu() {
    this._isOpen = !this._isOpen;
    this.navLinks.classList.toggle('open', this._isOpen);
    this.hamburger.setAttribute('aria-expanded', String(this._isOpen));
    document.body.style.overflow = this._isOpen ? 'hidden' : '';
  }

  _closeMenu() {
    this._isOpen = false;
    this.navLinks.classList.remove('open');
    this.hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
}


/* ============================================================
   CLASS: ScrollReveal
   Observes elements and reveals them on scroll
   ============================================================ */
class ScrollReveal {
  constructor(selector = '.reveal', threshold = 0.15) {
    this.elements  = document.querySelectorAll(selector);
    this.threshold = threshold;
    this._init();
  }

  _init() {
    if (!('IntersectionObserver' in window)) {
      // Fallback: show all immediately
      this.elements.forEach(el => el.classList.add('visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target); // Once revealed, stop watching
          }
        });
      },
      { threshold: this.threshold, rootMargin: '0px 0px -40px 0px' }
    );

    this.elements.forEach(el => observer.observe(el));
  }
}


/* ============================================================
   CLASS: GalleryLightbox
   Opens a modal viewer for gallery images with prev/next nav
   ============================================================ */
class GalleryLightbox {
  constructor(gallerySelector, lightboxId) {
    this.galleryItems = Array.from(document.querySelectorAll(gallerySelector));
    this.lightbox     = document.getElementById(lightboxId);
    this.imgEl        = document.getElementById('lightboxImg');
    this.captionEl    = document.getElementById('lightboxCaption');
    this.closeBtn     = document.getElementById('lightboxClose');
    this.prevBtn      = document.getElementById('lightboxPrev');
    this.nextBtn      = document.getElementById('lightboxNext');
    this.currentIndex = 0;

    if (!this.lightbox) return;
    this._bindEvents();
  }

  _getItemData(item) {
    const img     = item.querySelector('img');
    const caption = item.getAttribute('data-caption') || img?.getAttribute('alt') || '';
    return { src: img?.src || '', alt: img?.getAttribute('alt') || '', caption };
  }

  _open(index) {
    this.currentIndex = index;
    this._render();
    this.lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    this.imgEl.focus();
  }

  _close() {
    this.lightbox.classList.remove('active');
    document.body.style.overflow = '';
  }

  _prev() {
    this.currentIndex = (this.currentIndex - 1 + this.galleryItems.length) % this.galleryItems.length;
    this._render();
  }

  _next() {
    this.currentIndex = (this.currentIndex + 1) % this.galleryItems.length;
    this._render();
  }

  _render() {
    const data = this._getItemData(this.galleryItems[this.currentIndex]);
    this.imgEl.style.opacity = '0';
    this.imgEl.src = data.src;
    this.imgEl.alt = data.alt;
    this.captionEl.textContent = data.caption;
    this.imgEl.onload = () => {
      this.imgEl.style.opacity = '1';
      this.imgEl.style.transition = 'opacity 0.3s ease';
    };
  }

  _bindEvents() {
    // Open on click
    this.galleryItems.forEach((item, index) => {
      item.addEventListener('click', () => this._open(index));
      item.style.cursor = 'pointer';
    });

    // Controls
    this.closeBtn?.addEventListener('click', () => this._close());
    this.prevBtn?.addEventListener('click', () => this._prev());
    this.nextBtn?.addEventListener('click', () => this._next());

    // Close on backdrop click
    this.lightbox.addEventListener('click', (e) => {
      if (e.target === this.lightbox) this._close();
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (!this.lightbox.classList.contains('active')) return;
      if (e.key === 'Escape')       this._close();
      if (e.key === 'ArrowLeft')    this._prev();
      if (e.key === 'ArrowRight')   this._next();
    });

    // Touch/swipe support
    let touchStartX = 0;
    this.lightbox.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    this.lightbox.addEventListener('touchend', (e) => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) {
        diff > 0 ? this._next() : this._prev();
      }
    }, { passive: true });
  }
}


/* ============================================================
   CLASS: HeroParallax
   Subtle parallax effect on the hero background image
   ============================================================ */
class HeroParallax {
  constructor(imgId, factor = 0.3) {
    this.img    = document.getElementById(imgId);
    this.factor = factor;

    if (!this.img) return;
    this._bindEvents();
  }

  _onScroll() {
    const scrollY = window.scrollY;
    const shift   = scrollY * this.factor;
    this.img.style.transform = `scale(1) translateY(${shift}px)`;
  }

  _bindEvents() {
    window.addEventListener('scroll', () => this._onScroll(), { passive: true });
  }
}


/* ============================================================
   CLASS: ContactForm
   Handles CTA form submission with basic validation & feedback
   ============================================================ */
class ContactForm {
  constructor(config) {
    this.nameInput  = document.getElementById(config.nameId);
    this.emailInput = document.getElementById(config.emailId);
    this.tourSelect = document.getElementById(config.tourId);
    this.submitBtn  = document.getElementById(config.submitId);
    this.msgEl      = document.getElementById(config.msgId);

    if (!this.submitBtn) return;
    this._bindEvents();
  }

  _validate() {
    const name  = this.nameInput?.value.trim();
    const email = this.emailInput?.value.trim();
    const tour  = this.tourSelect?.value;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!name || name.length < 2) {
      return { valid: false, msg: '⚠️ Please enter your full name.' };
    }
    if (!email || !emailRegex.test(email)) {
      return { valid: false, msg: '⚠️ Please enter a valid email address.' };
    }
    if (!tour) {
      return { valid: false, msg: '⚠️ Please select a tour type.' };
    }
    return { valid: true };
  }

  _showMessage(msg, isSuccess = true) {
    if (!this.msgEl) return;
    this.msgEl.textContent = msg;
    this.msgEl.style.color = isSuccess ? '#3ba6e8' : '#f87171';
    this.msgEl.style.opacity = '1';
    setTimeout(() => {
      this.msgEl.style.opacity = '0';
    }, 4500);
  }

  _setLoading(loading) {
    if (!this.submitBtn) return;
    this.submitBtn.disabled  = loading;
    this.submitBtn.textContent = loading ? 'Sending…' : 'Send Inquiry';
  }

  _reset() {
    if (this.nameInput)  this.nameInput.value  = '';
    if (this.emailInput) this.emailInput.value = '';
    if (this.tourSelect) this.tourSelect.value = '';
  }

  _submit(e) {
    e.preventDefault();
    const result = this._validate();
    if (!result.valid) {
      this._showMessage(result.msg, false);
      return;
    }

    this._setLoading(true);

    // Simulate async submission (would be replaced with real API call)
    setTimeout(() => {
      this._setLoading(false);
      this._reset();
      this._showMessage('✅ Your inquiry has been sent! We\'ll be in touch within 24 hours.');
    }, 1600);
  }

  _bindEvents() {
    this.submitBtn.addEventListener('click', (e) => this._submit(e));

    // Real-time validation feedback
    [this.nameInput, this.emailInput].forEach(input => {
      if (!input) return;
      input.addEventListener('blur', () => {
        const result = this._validate();
        if (!result.valid && this.msgEl) {
          // Silent — only show on submit
        }
      });
    });
  }
}


/* ============================================================
   CLASS: RevealDecorator
   Adds .reveal classes to sections/cards automatically
   ============================================================ */
class RevealDecorator {
  constructor() {
    this._decorate();
  }

  _decorate() {
    const targets = [
      { selector: '.attraction-card', delayStart: 0 },
      { selector: '.visit-card',      delayStart: 0 },
      { selector: '.about-text',      delayStart: 0 },
      { selector: '.about-visual',    delayStart: 1 },
      { selector: '.gallery-item',    delayStart: 0 },
      { selector: '.stat-item',       delayStart: 0 },
      { selector: '.section-header',  delayStart: 0 },
      { selector: '.exp-content',     delayStart: 0 },
      { selector: '.cta-inner',       delayStart: 0 },
      { selector: '.footer-brand',    delayStart: 0 },
      { selector: '.footer-col',      delayStart: 0 },
    ];

    targets.forEach(({ selector, delayStart }) => {
      document.querySelectorAll(selector).forEach((el, i) => {
        el.classList.add('reveal');
        const delay = Math.min(i + delayStart, 4);
        if (delay > 0) el.classList.add(`reveal-delay-${delay}`);
      });
    });
  }
}


/* ============================================================
   CLASS: SmoothScroll
   Smooth scrolling for anchor links with offset for navbar
   ============================================================ */
class SmoothScroll {
  constructor(offset = 80) {
    this.offset = offset;
    this._bindEvents();
  }

  _bindEvents() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', (e) => {
        const href   = link.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - this.offset;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }
}


/* ============================================================
   CLASS: IjenApp  — Main Orchestrator
   Initialises all modules in the correct order
   ============================================================ */
class IjenApp {
  constructor() {
    this._modules = {};
    this._init();
  }

  _init() {
    // 1. Decorate elements before observing
    this._modules.decorator    = new RevealDecorator();

    // 2. Core navigation
    this._modules.nav          = new NavController('navbar', 'hamburger', '.nav-links');
    this._modules.smoothScroll = new SmoothScroll(80);

    // 3. Visual interactions
    this._modules.lightbox     = new GalleryLightbox('.gallery-item', 'lightbox');
    this._modules.parallax     = new HeroParallax('heroImg', 0.25);

    // 4. Scroll reveal (after decorating)
    this._modules.scrollReveal = new ScrollReveal('.reveal', 0.12);

    // 5. Form
    this._modules.form = new ContactForm({
      nameId:   'ctaName',
      emailId:  'ctaEmail',
      tourId:   'ctaTour',
      submitId: 'ctaSubmit',
      msgId:    'ctaMsg',
    });

    console.info('[IjenApp] All modules initialized:', Object.keys(this._modules));
  }

  getModule(name) {
    return this._modules[name] || null;
  }
}


/* ============================================================
   BOOTSTRAP — Wait for DOM, then launch
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  window.ijenApp = new IjenApp();
});
