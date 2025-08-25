/* main.js
 - Smooth scroll for internal links
 - Reveal on scroll
 - Blog expand/collapse
 - Contact validation + fake submit
 - Reviews carousel controls + autoplay
 - Dark mode toggle (persists in localStorage)
 - Hero parallax (JS-driven; limited intensity)
 - Gallery lightbox (click to enlarge, prev/next, keyboard)
 - Subtle interactions for gallery hover (no neon)
 - Stat counters (start when section visible)
*/

document.addEventListener('DOMContentLoaded', () => {
  /* -------- Smooth scroll for internal links -------- */
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', e=>{
      const href = a.getAttribute('href');
      if(!href || href === '#') return;
      const target = document.querySelector(href);
      if(target){
        e.preventDefault();
        target.scrollIntoView({ behavior:'smooth', block:'start' });
        history.pushState(null,'',href);
      }
    });
  });

  /* -------- Year in footer -------- */
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  /* -------- IntersectionObserver for reveal animations -------- */
  const ioReveal = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('visible');
        ioReveal.unobserve(entry.target);
      }
    });
  },{ threshold: 0.12 });

  document.querySelectorAll('.reveal').forEach(el=> ioReveal.observe(el));

  /* -------- Blog "Czytaj więcej" toggles -------- */
  document.querySelectorAll('[data-post]').forEach(post=>{
    const btn = post.querySelector('.more-toggle');
    const more = post.querySelector('.more');
    if(!btn || !more) return;

    const setState = (expanded)=>{
      post.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      btn.textContent = expanded ? 'Czytaj mniej' : 'Czytaj więcej';
    };
    setState(false);
    btn.addEventListener('click', ()=>{
      const isOpen = post.getAttribute('aria-expanded') === 'true';
      setState(!isOpen);
      // animate simple height
      if(!isOpen){
        more.style.maxHeight = more.scrollHeight + 'px';
      } else {
        more.style.maxHeight = '';
      }
    });
  });

  /* -------- CONTACT FORM validation (on contact section) -------- */
  const contactForm = document.querySelector('.contact-form');
  if(contactForm){
    const cfields = {
      name: contactForm.querySelector('#cname'),
      email: contactForm.querySelector('#cemail'),
      message: contactForm.querySelector('#cmessage')
    };
    const cnote = contactForm.querySelector('.form-note');

    const emailValid = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

    function showError(input, msg){
      const small = input.parentElement.querySelector('.error');
      small.textContent = msg || '';
      if(msg) input.setAttribute('aria-invalid','true'); else input.removeAttribute('aria-invalid');
    }

    function validateContact(){
      let ok = true;
      if(!cfields.name.value.trim() || cfields.name.value.trim().length < 2){
        showError(cfields.name, 'Podaj imię (min. 2 znaki).'); ok=false;
      } else showError(cfields.name);

      if(!emailValid(cfields.email.value)){
        showError(cfields.email, 'Podaj poprawny email.'); ok=false;
      } else showError(cfields.email);

      if(!cfields.message.value.trim() || cfields.message.value.trim().length < 10){
        showError(cfields.message, 'Wiadomość powinna mieć min. 10 znaków.'); ok=false;
      } else showError(cfields.message);

      return ok;
    }

    contactForm.addEventListener('submit', e=>{
      e.preventDefault();
      if(validateContact()){
        cnote.textContent = 'Dziękujemy! Twoja wiadomość została wysłana.';
        contactForm.reset();
        setTimeout(()=> cnote.textContent = '', 6000);
      } else {
        cnote.textContent = 'Proszę poprawić błędy w formularzu.';
      }
    });
    // live validation
    contactForm.querySelectorAll('input,textarea').forEach(i => i.addEventListener('input', validateContact));
  }

  /* -------- Reviews carousel controls + autoplay -------- */
  const reviewsEl = document.getElementById('reviewsCarousel');
  const revLeft = document.querySelector('.rev-left');
  const revRight = document.querySelector('.rev-right');

  if(reviewsEl){
    revLeft && revLeft.addEventListener('click', ()=> {
      reviewsEl.scrollBy({ left: -320, behavior: 'smooth' });
    });
    revRight && revRight.addEventListener('click', ()=> {
      reviewsEl.scrollBy({ left: 320, behavior: 'smooth' });
    });

    // autoplay: gentle auto-scroll loop
    let autoScrollInterval = setInterval(()=> {
      if(!reviewsEl) return;
      const maxScroll = reviewsEl.scrollWidth - reviewsEl.clientWidth;
      if(reviewsEl.scrollLeft >= maxScroll - 5){
        reviewsEl.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        reviewsEl.scrollBy({ left: 320, behavior: 'smooth' });
      }
    }, 4200);

    // pause autoplay on hover / focus
    reviewsEl.addEventListener('mouseenter', ()=> clearInterval(autoScrollInterval));
    reviewsEl.addEventListener('mouseleave', ()=> {
      autoScrollInterval = setInterval(()=> {
        const maxScroll = reviewsEl.scrollWidth - reviewsEl.clientWidth;
        if(reviewsEl.scrollLeft >= maxScroll - 5){
          reviewsEl.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          reviewsEl.scrollBy({ left: 320, behavior: 'smooth' });
        }
      }, 4200);
    });
  }

  /* -------- Simple image hover parallax (gallery) -------- */
  document.querySelectorAll('.tile').forEach(tile=>{
    tile.addEventListener('mousemove', (e)=>{
      const img = tile.querySelector('img');
      if(!img) return;
      const r = tile.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width/2) / r.width * 8;
      const y = (e.clientY - r.top - r.height/2) / r.height * 6;
      img.style.transform = `scale(1.04) translate(${x}px, ${y}px)`;
    });
    tile.addEventListener('mouseleave', ()=>{
      const img = tile.querySelector('img');
      if(img) img.style.transform = '';
    });

    // open lightbox on click
    tile.addEventListener('click', (e)=>{
      const img = tile.querySelector('img');
      if(img) openLightboxFromSrc(img.getAttribute('src'), img.getAttribute('alt') || '');
    });
  });

  /* -------- LIGHTBOX (gallery zoom) -------- */
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImage');
  const lbCaption = document.getElementById('lightboxCaption');
  const lbClose = document.querySelector('.lb-close');
  const lbPrev = document.querySelector('.lb-prev');
  const lbNext = document.querySelector('.lb-next');

  // gather gallery images (in order)
  const galleryImgs = Array.from(document.querySelectorAll('.masonry .tile img')).map(img => ({
    src: img.getAttribute('src'),
    alt: img.getAttribute('alt') || ''
  }));
  let currentIndex = -1;

  function openLightbox(index){
    if(index < 0 || index >= galleryImgs.length) return;
    const item = galleryImgs[index];
    lbImg.src = item.src;
    lbImg.alt = item.alt;
    lbCaption.textContent = item.alt || (`Zdjęcie ${index + 1}`);
    lb.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
    currentIndex = index;
  }
  function openLightboxFromSrc(src, alt){
    const idx = galleryImgs.findIndex(it => it.src === src);
    if(idx === -1){
      // fallback - just show
      lbImg.src = src; lbImg.alt = alt; lbCaption.textContent = alt || '';
      lb.setAttribute('aria-hidden','false');
      document.body.style.overflow = 'hidden';
      currentIndex = idx;
    } else openLightbox(idx);
  }
  function closeLightbox(){
    lb.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
    lbImg.src = '';
    currentIndex = -1;
  }
  function showPrev(){
    if(galleryImgs.length === 0) return;
    let next = currentIndex - 1;
    if(next < 0) next = galleryImgs.length - 1;
    openLightbox(next);
  }
  function showNext(){
    if(galleryImgs.length === 0) return;
    let next = currentIndex + 1;
    if(next >= galleryImgs.length) next = 0;
    openLightbox(next);
  }

  if(lbClose) lbClose.addEventListener('click', closeLightbox);
  if(lbPrev) lbPrev.addEventListener('click', (e)=>{ e.stopPropagation(); showPrev(); });
  if(lbNext) lbNext.addEventListener('click', (e)=>{ e.stopPropagation(); showNext(); });
  // click outside image closes
  const lbStage = document.querySelector('.lb-stage');
  if(lb){
    lb.addEventListener('click', (e)=>{
      if(e.target === lb || e.target === lbStage) closeLightbox();
    });
  }
  // keyboard
  document.addEventListener('keydown', (e)=>{
    if(lb && lb.getAttribute('aria-hidden') === 'false'){
      if(e.key === 'Escape') closeLightbox();
      if(e.key === 'ArrowLeft') showPrev();
      if(e.key === 'ArrowRight') showNext();
    }
  });

  /* -------- STAT COUNTERS (animate when visible) -------- */
  (function setupStats(){
    const statSection = document.querySelector('#stats');
    if(!statSection) return;
    const statEls = Array.from(statSection.querySelectorAll('.stat-number'));

    let started = false;
    const duration = 2000; // 2 seconds

    function easeOutQuad(t){ return t*(2-t); }

    const animateAll = () => {
      statEls.forEach(el => {
        const target = parseInt(el.getAttribute('data-target') || '0', 10);
        if(isNaN(target)) return;
        let start = null;
        const from = 0;
        function step(ts){
          if(!start) start = ts;
          const elapsed = ts - start;
          const progress = Math.min(1, elapsed / duration);
          const eased = easeOutQuad(progress);
          const value = Math.round(from + (target - from) * eased);
          el.textContent = value.toLocaleString('pl-PL');
          if(progress < 1){
            requestAnimationFrame(step);
          } else {
            el.textContent = target.toLocaleString('pl-PL');
          }
        }
        requestAnimationFrame(step);
      });
    };

    const observer = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting && !started){
          started = true;
          animateAll();
          observer.disconnect();
        }
      });
    }, { threshold: 0.4 });

    observer.observe(statSection);
  })();

  /* -------- Dark mode toggle -------- */
  const darkToggle = document.getElementById('darkToggle');
  if(darkToggle){
    const body = document.body;
    const stored = localStorage.getItem('theme');
    if(stored === 'dark') { body.classList.add('dark'); darkToggle.setAttribute('aria-pressed','true'); }
    darkToggle.addEventListener('click', ()=>{
      body.classList.toggle('dark');
      const isDark = body.classList.contains('dark');
      darkToggle.setAttribute('aria-pressed', String(isDark));
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  /* -------- Accessibility: focus outlines for keyboard users only -------- */
  function handleFirstTab(e){
    if(e.key === 'Tab'){
      document.body.classList.add('show-focus');
      window.removeEventListener('keydown', handleFirstTab);
    }
  }
  window.addEventListener('keydown', handleFirstTab);

  /* -------- Small UI nicety: smooth scroll on back/forward navigation -------- */
  window.addEventListener('popstate', ()=> {
    const hash = location.hash;
    if(hash){
      const t = document.querySelector(hash);
      if(t) t.scrollIntoView({ behavior:'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  /* -------- HERO PARALLAX (JS) --------
     - updates transform of hero image based on window scroll
     - caps effect so it only moves while header is visible
     - reduces motion on small screens
  */
  (function setupHeroParallax(){
    const header = document.getElementById('siteHeader');
    const heroImg = document.getElementById('heroImage');
    if(!header || !heroImg) return;

    let ticking = false;
    function onScroll(){
      if(!ticking){
        window.requestAnimationFrame(()=> {
          updateParallax();
          ticking = false;
        });
        ticking = true;
      }
    }

    function updateParallax(){
      const headerRect = header.getBoundingClientRect();
      const headerHeight = headerRect.height;
      // Only animate if header is (partially) visible
      if(headerRect.bottom > 0){
        const scrollY = Math.max(0, window.scrollY || window.pageYOffset);
        const offset = Math.min(scrollY, headerHeight); // cap at headerHeight
        // compute intensity; milder on small screens
        const intensity = window.innerWidth < 700 ? 0.10 : 0.18;
        const translateY = Math.round(offset * intensity);
        // slight scale for depth
        const scale = 1 + Math.min(0.04, offset / (headerHeight * 20));
        heroImg.style.transform = `translate3d(0, ${translateY}px, 0) scale(${scale})`;
      }
    }

    // initial call
    updateParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', updateParallax);
    setTimeout(updateParallax, 300);
  })();

});
