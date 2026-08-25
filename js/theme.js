/* ==========================================================
   theme.js — ALTERNÂNCIA DE TEMA (LAB ↔ NEON)
   Alterna a classe .dark no body e atualiza o botão ativo.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const body     = document.body;
  const lightBtn = document.getElementById('lightBtn');
  const darkBtn  = document.getElementById('darkBtn');

  if (!lightBtn || !darkBtn) return;

  /**
   * Ativa o tema claro (remove .dark do body)
   * e atualiza qual botão está marcado como .active.
   */
  function setLight() {
    body.classList.remove('dark');
    lightBtn.classList.add('active');
    darkBtn.classList.remove('active');
  }

  /**
   * Ativa o tema escuro (adiciona .dark ao body)
   * e atualiza qual botão está marcado como .active.
   */
  function setDark() {
    body.classList.add('dark');
    darkBtn.classList.add('active');
    lightBtn.classList.remove('active');
  }

  // Eventos dos botões
  lightBtn.addEventListener('click', setLight);
  darkBtn.addEventListener('click', setDark);
});
