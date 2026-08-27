/**
 * Sami & Tech (سامی و تک) - Vanilla JavaScript Client
 * Handles mobile menu, scroll effects, product filters, telegram ordering, FAQ accordions, and toasts.
 */

// Configuration
const TELEGRAM_BOT_USERNAME = 'samiotechstorebot';
const TELEGRAM_BOT_URL = `https://t.me/${TELEGRAM_BOT_USERNAME}`;

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initMobileMenu();
  initScrollReveal();
  initProductFilters();
  initFaqAccordion();
  initContactForm();
  initTelegramOrderModal();
});

/* 1. Header scroll visual depth */
function initNavbarScroll() {
  const header = document.querySelector('header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* 2. Mobile Menu Toggle */
function initMobileMenu() {
  const toggleBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener('click', () => {
    const isHidden = mobileMenu.classList.contains('hidden');
    if (isHidden) {
      mobileMenu.classList.remove('hidden');
      mobileMenu.classList.add('flex');
    } else {
      mobileMenu.classList.add('hidden');
      mobileMenu.classList.remove('flex');
    }
  });

  // Close when clicking a link
  mobileMenu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileMenu.classList.add('hidden');
      mobileMenu.classList.remove('flex');
    });
  });
}

/* 3. Scroll Reveal Animation */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (revealElements.length === 0) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => observer.observe(el));
}

/* 4. Product Filtering (for products.html) */
function initProductFilters() {
  const filterButtons = document.querySelectorAll('[data-filter]');
  const productCards = document.querySelectorAll('[data-category]');
  if (filterButtons.length === 0 || productCards.length === 0) return;

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      // Update active button styles
      filterButtons.forEach(b => {
        b.classList.remove('bg-primary', 'text-on-primary');
        b.classList.add('bg-surface-container-high', 'text-on-surface');
      });
      btn.classList.remove('bg-surface-container-high', 'text-on-surface');
      btn.classList.add('bg-primary', 'text-on-primary');

      // Filter cards with smooth animation
      productCards.forEach(card => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        if (filter === 'all' || categories.includes(filter)) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 20);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.96)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });
}

/* 5. FAQ Accordions (for contact.html) */
function initFaqAccordion() {
  const faqItems = document.querySelectorAll('.faq-item');
  if (faqItems.length === 0) return;

  faqItems.forEach(item => {
    const btn = item.querySelector('.faq-button');
    const content = item.querySelector('.faq-content');
    const icon = item.querySelector('.faq-icon');

    if (!btn || !content) return;

    btn.addEventListener('click', () => {
      const isOpen = !content.classList.contains('hidden');

      // Close all others
      faqItems.forEach(otherItem => {
        const otherContent = otherItem.querySelector('.faq-content');
        const otherIcon = otherItem.querySelector('.faq-icon');
        if (otherContent && otherContent !== content) {
          otherContent.classList.add('hidden');
          if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
        }
      });

      if (isOpen) {
        content.classList.add('hidden');
        if (icon) icon.style.transform = 'rotate(0deg)';
      } else {
        content.classList.remove('hidden');
        if (icon) icon.style.transform = 'rotate(180deg)';
      }
    });
  });
}

/* 6. Contact Form Validation & Submission */
function initContactForm() {
  const form = document.getElementById('contact-form');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.querySelector('[name="name"]')?.value.trim();
    const phone = form.querySelector('[name="phone"]')?.value.trim();
    const message = form.querySelector('[name="message"]')?.value.trim();

    if (!name || !phone || !message) {
      showToast('لطفاً تمامی فیلدهای فرم را تکمیل فرمایید.');
      return;
    }

    // Compose Telegram direct link as backup/action
    const text = encodeURIComponent(`پیام جدید از سایت سامی و تک:\n👤 نام: ${name}\n📞 شماره تماس: ${phone}\n💬 پیام: ${message}`);
    const telegramUrl = `${TELEGRAM_BOT_URL}?text=${text}`;

    showToast('پیام شما با موفقیت ثبت شد. در حال اتصال به پشتیبانی تلگرام...');
    form.reset();

    setTimeout(() => {
      window.open(telegramUrl, '_blank');
    }, 1200);
  });
}

/* 7. Telegram Ordering Modal */
function initTelegramOrderModal() {
  const modal = document.getElementById('telegram-order-modal');
  if (!modal) return;

  const closeBtn = document.getElementById('close-order-modal');
  const overlay = modal.querySelector('.modal-overlay');
  const modalTitle = document.getElementById('modal-product-title');
  const modalPrice = document.getElementById('modal-product-price');
  const modalImg = document.getElementById('modal-product-img');
  const qtyInput = document.getElementById('order-qty');
  const submitOrderBtn = document.getElementById('submit-telegram-order');
  const directLinkBtn = document.getElementById('direct-telegram-link');

  let currentProduct = { name: '', price: '', img: '' };

  window.openOrderModal = function(name, price, img) {
    currentProduct = { name, price, img };
    if (modalTitle) modalTitle.textContent = name;
    if (modalPrice) modalPrice.textContent = price;
    if (modalImg && img) modalImg.src = img;
    if (qtyInput) qtyInput.value = 1;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (overlay) overlay.addEventListener('click', closeModal);

  // Qty Increment/Decrement
  const decBtn = document.getElementById('qty-dec');
  const incBtn = document.getElementById('qty-inc');
  if (decBtn && qtyInput) {
    decBtn.addEventListener('click', () => {
      let val = parseInt(qtyInput.value) || 1;
      if (val > 1) qtyInput.value = val - 1;
    });
  }
  if (incBtn && qtyInput) {
    incBtn.addEventListener('click', () => {
      let val = parseInt(qtyInput.value) || 1;
      qtyInput.value = val + 1;
    });
  }

  if (submitOrderBtn) {
    submitOrderBtn.addEventListener('click', () => {
      const qty = qtyInput ? qtyInput.value : 1;
      const orderNote = document.getElementById('order-note')?.value.trim() || '';
      let msg = `سلام، قصد ثبت سفارش در سامی و تک را دارم:\n📦 محصول: ${currentProduct.name}\n💰 قیمت واحد: ${currentProduct.price}\n🔢 تعداد: ${qty}`;
      if (orderNote) {
        msg += `\n📝 توضیحات: ${orderNote}`;
      }

      const url = `https://t.me/${TELEGRAM_BOT_USERNAME}?text=${encodeURIComponent(msg)}`;
      showToast('در حال انتقال به تلگرام برای نهایی‌سازی سفارش...');
      setTimeout(() => {
        window.open(url, '_blank');
        closeModal();
      }, 700);
    });
  }

  if (directLinkBtn) {
    directLinkBtn.addEventListener('click', () => {
      window.open(TELEGRAM_BOT_URL, '_blank');
    });
  }
}

/* 8. Toast Notification Utility */
function showToast(message) {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <span class="material-symbols-outlined text-[18px]">info</span>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3100);
}
