/**
 * ==========================================================
 * dados.js — COPY E PROJETOS DA MANOLABS (2026)
 * Centralização de dados integrada nativamente ao CSS do site.
 * ==========================================================
 */

const PERFIL_DADOS = {
  subtitle: "Desenvolvendo automações inteligentes, interfaces de alta performance e hardware sob medida no Sertão de Pernambuco.",
  localizacao: "Salgueiro - PE // Sertão",
  especialidade: "Full-Stack Dev & AI Automations",
  focoAtual: "ManoLabs Labs: Projetos 3D & MIDI Controllers"
};

const PROJETOS_LISTA = [
  {
    id: "LOG #001",
    titulo: "FRETBOARD MAPPER & AUDIO LAB",
    categoria: "MANOLABS MUSIC STUDIO",
    descricao: "Mapeador dinâmico de escalas musicais integrado a uma backing track interativa com suporte ao sistema CAGED. Módulo de software do ecossistema de áudio, rodando inteiramente client-side com síntese nativa via Web Audio API.",
    link: "https://seu-dominio.com/fretboard-mapper", // Substitua pela URL real
    tecnologias: ["Vanilla JS", "Audio Synthesis", "CSS Grid", "UX Design"]
  },
  {
    id: "LOG #002",
    titulo: "AUDIO LAB // FX EDITOR",
    categoria: "MANOLABS MUSIC STUDIO",
    descricao: "Editor e processador de efeitos de áudio digital no navegador. Permite upload de arquivos, renderização de forma de onda em tempo real e aplicação de filtros complexos (Reverb Decay, Delay, Distortion, Lofi e Bass Boost) com exportação nativa para MP3.",
    link: "https://seu-dominio.com/audio-lab", // Link para o index desse novo projeto
    tecnologias: ["Web Audio API", "HTML5 Canvas", "OfflineAudioContext", "Lame.js"]
  },
  {
    id: "LOG #003",
    titulo: "MANOLABS MIDI CONTROLLER",
    categoria: "HARDWARE / 3D PRINTING",
    descricao: "Protótipo de controlador MIDI físico personalizado para produção musical. Arquitetura baseada em Raspberry Pi, firmware bare-metal desenvolvido em MicroPython e chassi estrutural projetado e impresso em 3D.",
    link: "#",
    tecnologias: ["Raspberry Pi", "MicroPython", "3D Printing", "CAD Modeling"]
  },
  {
    id: "LOG #004",
    titulo: "IA AUTOMATIONS PACK",
    categoria: "AUTOMATION / API",
    descricao: "Orquestração assíncrona de agentes inteligentes baseados em LLMs locais e via API. Soluções focadas em automação de rotinas de scraping, processamento de dados e geração automatizada de landing pages otimizadas para tráfego.",
    link: "#",
    tecnologias: ["AI Agents", "Python", "API Integration", "Automations"]
  }
];

// Lógica de injeção dos dados respeitando estritamente o layout do HTML e CSS
document.addEventListener('DOMContentLoaded', () => {
  // 1. Injeta os dados da seção Hero e Painel Glass da Bio
  const subtitleEl = document.querySelector('.subtitle');
  if (subtitleEl) subtitleEl.textContent = PERFIL_DADOS.subtitle;

  const locEl = document.getElementById('bioLocalizacao');
  if (locEl) locEl.textContent = PERFIL_DADOS.localizacao;

  const espEl = document.getElementById('bioEspecialidade');
  if (espEl) espEl.textContent = PERFIL_DADOS.especialidade;

  const focoEl = document.getElementById('bioFoco');
  if (focoEl) focoEl.textContent = PERFIL_DADOS.focoAtual;

  // 2. Renderiza os cards de projetos utilizando a estrutura e classes nativas do cards.css
  const container = document.getElementById('projectsContainer');
  if (!container) return;

  container.innerHTML = PROJETOS_LISTA.map(proj => {
    // Gera as spans de tecnologia dinamicamente para cada projeto
    const tagsHTML = proj.tecnologias.map(tech => `<span>${tech}</span>`).join('');

    return `
      <div class="log-card">
        <div class="log-id">${proj.id}</div>
        <h3 class="log-title">${proj.titulo}</h3>
        <p class="subtitle" style="font-size: 0.95rem; line-height: 1.5; margin-bottom: 1rem; text-align: left; max-width: 100%;">
          ${proj.descricao}
        </p>
        
        <div class="tech-tags">
          ${tagsHTML}
        </div>

        <a href="${proj.link}" 
           style="display: inline-block; margin-top: 1.5rem; font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-neon-blue); text-decoration: none; font-weight: 600;" 
           ${proj.link === '#' ? 'onclick="return false;"' : 'target="_blank"'}>
          INSPECIONAR_LOG() ↗
        </a>
      </div>
    `;
  }).join('');
});