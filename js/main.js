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

  const phrase = 'Automação humanizada';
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
   3. DEMO BLOCK TABS & DSP AUDIO VISUALIZER
   --------------------------------------------------------- */
function initDemoBlock() {
  const tabBtns = document.querySelectorAll('.demo-tab-btn');
  const tabPanes = document.querySelectorAll('.demo-pane');
  const audioCanvas = document.getElementById('demoAudioCanvas');

  // Tab switching
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(target);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // DSP Audio Wave Simulation
  if (audioCanvas) {
    const ctx = audioCanvas.getContext('2d');
    let width = audioCanvas.width = audioCanvas.parentElement.offsetWidth || 500;
    let height = audioCanvas.height = 140;

    window.addEventListener('resize', () => {
      width = audioCanvas.width = audioCanvas.parentElement.offsetWidth || 500;
      height = audioCanvas.height = 140;
    });

    let phase = 0;
    let harmonics = [
      { freq: 0.02, amp: 28, speed: 0.04 },
      { freq: 0.05, amp: 14, speed: 0.07 },
      { freq: 0.09, amp: 8, speed: 0.09 }
    ];

    function drawAudioWave() {
      ctx.clearRect(0, 0, width, height);

      // Grid background lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      // Main audio harmonic curve (ManoLabs Cyan / Blue)
      ctx.beginPath();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#00E5FF';

      for (let x = 0; x < width; x++) {
        let y = height / 2;
        harmonics.forEach(h => {
          y += Math.sin(x * h.freq + phase * h.speed) * h.amp;
        });

        // Center envelope attenuation
        const envelope = Math.sin((x / width) * Math.PI);
        const modulatedY = height / 2 + (y - height / 2) * envelope;

        if (x === 0) ctx.moveTo(x, modulatedY);
        else ctx.lineTo(x, modulatedY);
      }
      ctx.stroke();

      // Second harmonic (ManoLabs Pink Pitch-Shifted)
      ctx.beginPath();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = 'rgba(242, 7, 160, 0.75)';
      for (let x = 0; x < width; x++) {
        let y = height / 2;
        harmonics.forEach(h => {
          y += Math.cos(x * h.freq * 1.5 + phase * h.speed * 1.2) * (h.amp * 0.7);
        });
        const envelope = Math.sin((x / width) * Math.PI);
        const modulatedY = height / 2 + (y - height / 2) * envelope;

        if (x === 0) ctx.moveTo(x, modulatedY);
        else ctx.lineTo(x, modulatedY);
      }
      ctx.stroke();

      phase += 1;
      requestAnimationFrame(drawAudioWave);
    }

    requestAnimationFrame(drawAudioWave);
  }

  // Interactive MIDI Matrix buttons in Demo
  const midiButtons = document.querySelectorAll('.midi-demo-btn');
  midiButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      const note = btn.getAttribute('data-note') || 'C4';
      const statusEl = document.getElementById('midiActiveNote');
      if (statusEl) {
        statusEl.textContent = `NOTA ATIVA // ${note} (CH 1 — CC 64)`;
      }
    });
  });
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
