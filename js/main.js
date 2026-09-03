/**
 * ==========================================================
 * main.js — INTERAÇÕES, DEMO & TRANSIÇÕES MANOLABS
 * ==========================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Progressive Hero Title Reveal / Typing
  initHeroTyping();

  // 2. Navbar Scroll Behavior & Mobile Drawer
  initNavbar();

  // 3. Demo Block Interactive Tabs & Audio Wave Simulator (if present)
  initDemoBlock();

  // 4. Video Player Placeholder Handler
  initVideoPlayer();

  // 5. Scroll Triggered Element Reveals
  initScrollAnimations();
});

/* ---------------------------------------------------------
   1. HERO PROGRESSIVE TYPING
   --------------------------------------------------------- */
function initHeroTyping() {
  const titleEl = document.getElementById('heroTypewriter');
  if (!titleEl) return;

  const phrase = 'Automação e Agentes Pessoais';
  let index = 0;
  const speed = 45; // ms per char

  titleEl.textContent = '';

  function type() {
    if (index < phrase.length) {
      titleEl.textContent += phrase.charAt(index);
      index++;
      setTimeout(type, speed);
    }
  }

  setTimeout(type, 250);
}

/* ---------------------------------------------------------
   VIDEO PLAYER CONTROLLER
   --------------------------------------------------------- */
function initVideoPlayer() {
  const placeholder = document.getElementById('videoPlaceholder');
  const videoFrame = document.getElementById('videoPlayerFrame');
  if (!placeholder || !videoFrame) return;

  placeholder.addEventListener('click', () => {
    placeholder.style.display = 'none';
    const video = videoFrame.querySelector('video');
    const iframe = videoFrame.querySelector('iframe');
    if (video) {
      video.play();
    } else if (iframe && iframe.getAttribute('data-src')) {
      iframe.src = iframe.getAttribute('data-src');
    }
  });
}

/* ---------------------------------------------------------
   2. NAVBAR SCROLL EFFECT & MOBILE MENU
   --------------------------------------------------------- */
function initNavbar() {
  const navbar = document.querySelector('.site-nav');
  const mobileToggle = document.getElementById('mobileMenuToggle');
  const mobileMenu = document.getElementById('mobileMenuDrawer');

  if (navbar) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    }, { passive: true });
  }

  if (mobileToggle && mobileMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close when clicking link inside mobile menu
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', false);
        document.body.style.overflow = '';
      });
    });
  }
}

/* ---------------------------------------------------------
   3. DEMO BLOCK 3D OVERLAPPING DECK & WORKFLOW SYNC
   --------------------------------------------------------- */
function initDemoBlock() {
  const nodeCards = document.querySelectorAll('.workflow-node-card');
  const deckCards = document.querySelectorAll('.deck-card');
  const stage = document.getElementById('isometricDeckStage');

  if (!nodeCards.length || !deckCards.length) return;

  let activeIndex = 0;
  let autoTimer = null;
  let isHovered = false;

  function setActiveStage(index) {
    activeIndex = index;
    const total = deckCards.length;

    // Atualiza nós da coluna da esquerda
    nodeCards.forEach((node, idx) => {
      if (idx === index) {
        node.classList.add('active');
      } else {
        node.classList.remove('active');
      }
    });

    // Atualiza posições e profundidade 3D dos cards sobrepostos
    deckCards.forEach((card, idx) => {
      const offset = (idx - index + total) % total;
      card.setAttribute('data-offset', offset);
      if (offset === 0) {
        card.classList.add('active');
      } else {
        card.classList.remove('active');
      }
    });
  }

  // Interatividade nos nós da lista
  nodeCards.forEach((node, idx) => {
    node.addEventListener('click', () => {
      setActiveStage(idx);
      resetAutoTimer();
    });
    node.addEventListener('mouseenter', () => {
      setActiveStage(idx);
      isHovered = true;
    });
    node.addEventListener('mouseleave', () => {
      isHovered = false;
    });
  });

  // Interatividade ao clicar em qualquer card no deck 3D
  deckCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      setActiveStage(idx);
      resetAutoTimer();
    });
    card.addEventListener('mouseenter', () => {
      isHovered = true;
    });
    card.addEventListener('mouseleave', () => {
      isHovered = false;
    });
  });

  if (stage) {
    stage.addEventListener('mouseenter', () => { isHovered = true; });
    stage.addEventListener('mouseleave', () => { isHovered = false; });
  }

  // Inicializa offsets dos cards 3D
  setActiveStage(0);

  // Ciclo automático suave a cada 4 segundos
  function startAutoCycle() {
    autoTimer = setInterval(() => {
      if (!isHovered) {
        const nextIndex = (activeIndex + 1) % nodeCards.length;
        setActiveStage(nextIndex);
      }
    }, 4000);
  }

  function resetAutoTimer() {
    clearInterval(autoTimer);
    startAutoCycle();
  }

  startAutoCycle();
}

/* ---------------------------------------------------------
   4. EDITORIAL STORY CAROUSEL
   --------------------------------------------------------- */
function initStoryCarousel() {
  const track = document.getElementById('storyCarouselTrack');
  const slides = document.querySelectorAll('.story-slide');
  const prevBtn = document.getElementById('storyPrevBtn');
  const nextBtn = document.getElementById('storyNextBtn');
  const counterEl = document.getElementById('storyCounter');
  const dotsContainer = document.getElementById('storyDots');

  if (!track || slides.length === 0) return;

  let currentIndex = 0;
  const totalSlides = slides.length;

  // Create dot indicators
  if (dotsContainer) {
    dotsContainer.innerHTML = '';
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.className = `story-dot ${idx === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Ir para slide ${idx + 1}`);
      dot.addEventListener('click', () => goToSlide(idx));
      dotsContainer.appendChild(dot);
    });
  }

  function updateSlidePosition() {
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    
    if (counterEl) {
      counterEl.textContent = `0${currentIndex + 1} / 0${totalSlides}`;
    }

    if (dotsContainer) {
      const dots = dotsContainer.querySelectorAll('.story-dot');
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === currentIndex);
      });
    }
  }

  function goToSlide(index) {
    currentIndex = (index + totalSlides) % totalSlides;
    updateSlidePosition();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

  // Touch Swipe for mobile carousel
  let touchStartX = 0;
  track.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });

  track.addEventListener('touchend', (e) => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goToSlide(currentIndex + 1);
      else goToSlide(currentIndex - 1);
    }
  });
}

/* ---------------------------------------------------------
   5. SCROLL TRIGGERED ELEMENT REVEALS (INTERSECTION OBSERVER)
   --------------------------------------------------------- */
function initScrollAnimations() {
  const revealElements = document.querySelectorAll('.reveal-on-scroll');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  } else {
    // Fallback if IntersectionObserver not available
    revealElements.forEach(el => el.classList.add('is-revealed'));
  }
}
