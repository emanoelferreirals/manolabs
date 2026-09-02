/**
 * ==========================================================
 * story-animation.js — CONTROLE DA ANIMAÇÃO EM VÍDEO INTEGRADA
 * ManoLabs / Creative Engineering
 * ==========================================================
 */

class StoryVideoController {
  constructor() {
    this.video = document.getElementById('storyAnimationVideo');
    this.container = document.getElementById('storyVideoContainer');

    if (!this.video) return;

    this.init();
  }

  init() {
    // Configurações essenciais para reprodução contínua e sem controles
    this.video.muted = true;
    this.video.loop = true;
    this.video.playsInline = true;
    this.video.controls = false;

    // Garantir autoplay contínuo
    this.ensurePlay();

    // Interatividade: Efeito de luz ambiente que segue o cursor no hover
    if (this.container) {
      this.container.addEventListener('mousemove', (e) => this.handleMouseMove(e));
      this.container.addEventListener('mouseleave', () => this.handleMouseLeave());
    }

    // Otimização de Performance: Pausa quando fora de vista, retoma ao entrar
    this.setupIntersectionObserver();

    // Fallback para destravar autoplay em navegadores estritos no primeiro toque/clique
    const unlockAutoplay = () => {
      if (this.video && this.video.paused) {
        this.video.play().catch(() => {});
      }
      document.removeEventListener('touchstart', unlockAutoplay);
      document.removeEventListener('click', unlockAutoplay);
    };

    document.addEventListener('touchstart', unlockAutoplay, { passive: true, once: true });
    document.addEventListener('click', unlockAutoplay, { passive: true, once: true });
  }

  ensurePlay() {
    if (!this.video) return;
    const playPromise = this.video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        // Se o navegador bloquear o autoplay, tenta novamente com muted garantido
        this.video.muted = true;
        this.video.play().catch(() => {});
      });
    }
  }

  handleMouseMove(e) {
    if (!this.container) return;
    const rect = this.container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.container.style.setProperty('--mouse-x', `${x}px`);
    this.container.style.setProperty('--mouse-y', `${y}px`);
  }

  handleMouseLeave() {
    if (!this.container) return;
    this.container.style.setProperty('--mouse-x', '50%');
    this.container.style.setProperty('--mouse-y', '50%');
  }

  setupIntersectionObserver() {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          this.ensurePlay();
        } else {
          if (this.video && !this.video.paused) {
            this.video.pause();
          }
        }
      });
    }, { threshold: 0.15 });

    observer.observe(this.video);
  }
}

// Inicialização automática
document.addEventListener('DOMContentLoaded', () => {
  window.storyVideoController = new StoryVideoController();
});
