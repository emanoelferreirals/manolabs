/* ==========================================================
   glitch.js — EFEITO GLITCH NO TÍTULO
   Dispara o glitch ao carregar a página e ao clicar no título.
   ========================================================== */

/**
 * Adiciona a classe .glitch-active ao elemento e remove
 * após a duração da animação.
 *
 * @param {HTMLElement} el       - Elemento alvo
 * @param {number}      duration - Duração do glitch em ms
 */
function triggerGlitch(el, duration = 1600) {
  el.classList.add('glitch-active');
  setTimeout(() => el.classList.remove('glitch-active'), duration);
}

// Aguarda o DOM estar pronto para acessar os elementos
document.addEventListener('DOMContentLoaded', () => {
  const title = document.getElementById('mainTitle');
  if (!title) return;

  // Dispara glitch ao carregar a página (com pequeno delay)
  window.addEventListener('load', () => triggerGlitch(title, 1600));

  // Dispara glitch ao clicar no título (interação do usuário)
  title.addEventListener('click', () => triggerGlitch(title, 1200));
});
