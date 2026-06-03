/* ==========================================================
   typewriter.js — EFEITO DE DIGITAÇÃO NO TERMINAL
   Escreve o texto letra por letra no elemento #typedText.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const typedEl = document.getElementById('typedText');
  if (!typedEl) return;

  /* ---- CONFIGURAÇÕES ---- */
  const message   = '"Obrigado pela visita. Vamos construir algo?"'; // Texto a digitar
  const speed     = 50;    // ms entre cada letra (menor = mais rápido)
  const startDelay = 400;  // ms de delay antes de começar a digitar

  /* ---- LÓGICA ---- */
  let index = 0;

  /**
   * Adiciona uma letra por vez ao elemento e agenda a próxima.
   * Para automaticamente quando atinge o fim da string.
   */
  function typeWriter() {
    if (index < message.length) {
      typedEl.textContent += message.charAt(index);
      index++;
      setTimeout(typeWriter, speed);
    }
    // Chegou ao fim: cursor continua piscando via CSS
  }

  // Aguarda o delay inicial antes de começar
  setTimeout(typeWriter, startDelay);
});
