// Created by user on 10/24/2025, 11:37:06 AM
// Last modified by user on 10/25/2025, 12:18:34 PM
// main.js - enhances your static HTML with interactivity:
// - Mobile hamburger menu
// - Lazy loading images
// - Fetches /api/news and /api/events (if backend available) and injects content
// - Contact POST helper (works if you add a form with id="contactForm")
// - Small UI polish: header shadow on scroll

document.addEventListener('DOMContentLoaded', () => {
    try {
      initMobileMenu();
      setupLazyLoad();
      headerScrollShadow();
      fetchAndPopulateData();
      setupContactForm();
      enhanceAccessibility();
    } catch (err) {
      console.error('main.js init error:', err);
    }
  });
  
  function initMobileMenu() {
    // create a mobile toggle button and inject into header container (without changing original HTML)
    const container = document.querySelector('header .container');
    if (!container) return;
    const btn = document.createElement('button');
    btn.className = 'nav-toggle';
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Open navigation');
    btn.innerHTML = '☰';
    container.appendChild(btn);
  
    // create mobile menu from existing nav links
    const nav = document.querySelector('header ul');
    if (!nav) return;
  
    const mobileMenu = nav.cloneNode(true);
    mobileMenu.style.display = 'none';
    mobileMenu.style.flexDirection = 'column';
    mobileMenu.style.background = 'linear-gradient(180deg, #08263e, #0b3a66)';
    mobileMenu.style.padding = '12px';
    mobileMenu.style.position = 'absolute';
    mobileMenu.style.right = '18px';
    mobileMenu.style.top = '64px';
    mobileMenu.style.borderRadius = '8px';
    mobileMenu.style.zIndex = '90';
    mobileMenu.querySelectorAll('a').forEach(a => a.style.color = '#fff');
  
    container.appendChild(mobileMenu);
  
    btn.addEventListener('click', () => {
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      mobileMenu.style.display = expanded ? 'none' : 'flex';
    });
  
    // close on outside click
    document.addEventListener('click', (e) => {
      if (!container.contains(e.target) && mobileMenu.style.display === 'flex') {
        mobileMenu.style.display = 'none';
        btn.setAttribute('aria-expanded', 'false');
      }
    });
  }
  
  function setupLazyLoad() {
    const images = Array.from(document.querySelectorAll('img'));
    if ('loading' in HTMLImageElement.prototype) {
      images.forEach(img => img.setAttribute('loading','lazy'));
    } else if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            const img = e.target;
            if (img.dataset && img.dataset.src) {
              img.src = img.dataset.src;
            }
            obs.unobserve(img);
          }
        });
      }, {rootMargin: '200px'});
      images.forEach(img => {
        if (!img.src && img.dataset && img.dataset.src) obs.observe(img);
      });
    }
  }
  
  function headerScrollShadow() {
    const header = document.querySelector('header');
    if (!header) return;
    window.addEventListener('scroll', () => {
      if (window.scrollY > 16) header.style.boxShadow = '0 8px 26px rgba(2,6,23,0.14)';
      else header.style.boxShadow = '';
    }, {passive:true});
  }
  
  async function fetchAndPopulateData() {
    // Try to fetch /api/news and /api/events and inject if present
    try {
      const newsResp = await fetch('/api/news');
      if (newsResp.ok) {
        const news = await newsResp.json();
        injectNews(news);
      }
    } catch(e) {
      // backend might not be running - that's okay
      console.debug('No /api/news available', e);
    }
  
    try {
      const eventsResp = await fetch('/api/events');
      if (eventsResp.ok) {
        const events = await eventsResp.json();
        // Example: could inject events into a modal or an events section. For now log.
        console.debug('events loaded', events);
      }
    } catch(e) {
      console.debug('No /api/events available', e);
    }
  }
  
  function injectNews(newsList = []) {
    if (!Array.isArray(newsList) || newsList.length === 0) return;
    // We will create a small injection area at top of grid (without changing original HTML).
    const grid = document.querySelector('.grid');
    if (!grid) return;
    const wrapper = document.createElement('div');
    wrapper.className = 'item';
    const content = document.createElement('div');
    content.style.padding = '14px';
    content.innerHTML = `<h2 style="color:#0b3a66;margin-bottom:12px;">Latest community stories</h2>`;
    const list = document.createElement('div');
    list.className = 'inject-list';
    newsList.slice(0,5).forEach(n => {
      const card = document.createElement('div');
      card.className = 'news-card';
      card.innerHTML = `<h3>${escapeHtml(n.title)}</h3><div class="meta">${formatDate(n.published_at)} • <span class="badge">${escapeHtml(n.category || 'General')}</span></div><p>${escapeHtml(n.excerpt || n.body || '').slice(0,220)}</p>`;
      list.appendChild(card);
    });
    content.appendChild(list);
    wrapper.appendChild(content);
    grid.insertBefore(wrapper, grid.firstChild);
  }
  
  function setupContactForm() {
    const form = document.querySelector('#contactForm');
    if (!form) return;
    form.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (res.ok) {
          alert('Thank you — we received your message.');
          form.reset();
        } else {
          alert('Sorry, could not send message at this time.');
        }
      } catch (err) {
        alert('Network error. Please try again later.');
      }
    });
  }
  
  function enhanceAccessibility() {
    // Add skip link for keyboard users
    if (!document.querySelector('.skip-link')) {
      const skip = document.createElement('a');
      skip.className = 'skip-link';
      skip.href = '#main';
      skip.textContent = 'Skip to main content';
      skip.style.position = 'absolute';
      skip.style.left = '-9999px';
      skip.style.top = 'auto';
      skip.style.width = '1px';
      skip.style.height = '1px';
      skip.style.overflow = 'hidden';
      skip.style.zIndex = 9999;
      document.body.prepend(skip);
      skip.addEventListener('focus', () => {
        skip.style.left = '12px';
        skip.style.top = '12px';
        skip.style.width = 'auto';
        skip.style.height = 'auto';
        skip.style.background = '#fff';
        skip.style.color = '#0b3a66';
        skip.style.padding = '6px 12px';
        skip.style.borderRadius = '6px';
        skip.style.boxShadow = '0 4px 18px rgba(2,6,23,0.12)';
      });
      skip.addEventListener('blur', () => {
        skip.style.left = '-9999px';
      });
    }
  }
  
  /* Utilities */
  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) {
      return iso;
    }
  }
  function escapeHtml(str = '') {
    return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  }

  /* continuation*/

  const formHeading= document.querySelector(".form-heading");
const formInputs= document.querySelectorAll(".contact-form-input");
    
formInputs.forEach((input)=>{
    input.addEventListener("focus", ()=>{
        formHeading.style.opacity="0";
        setTimeout(() => {
            formHeading.textContent= `Your ${input.placeholder}`;
            formHeading.style.opacity="1";
        }, 300);
    });

        input.addEventListener("blur",()=>{
            formHeading.style.opacity="0";
            setTimeout(() => {
                formHeading.textContent='Contact Us';
                formHeading.style.opacity="1";
            }, 300);
        });
    
});
  