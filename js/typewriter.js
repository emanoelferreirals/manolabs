/* ==========================================================
   typewriter.js — EFEITO DE DIGITAÇÃO NO TERMINAL
   Escreve o texto letra por letra no elemento #typedText.
   ========================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const typedEl = document.getElementById('typedText');
  if (!typedEl) return;

  /* ---- CONFIGURAÇÕES ---- */
  const message    = 'manolabs --status => "Sistemas operacionais. Do Sertão para o mundo. Pronto para construir."';
  const speed      = 40;   // ms entre cada caractere
  const startDelay = 500;  // ms de delay antes de começar

  /* ---- LÓGICA ---- */
  let index = 0;

  function typeWriter() {
    if (index < message.length) {
      typedEl.textContent += message.charAt(index);
      index++;
      setTimeout(typeWriter, speed);
    }
  }

  setTimeout(typeWriter, startDelay);
});
