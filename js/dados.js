/**
 * ==========================================================
 * dados.js — COPY E PROJETOS DA MANOLABS (2026)
 * Ajustado para casar perfeitamente com os arquivos CSS nativos.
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
    titulo: "MUSIC STUDIO & MAPPER",
    descricao: "Mapeador dinâmico de escalas musicais integrado a uma backing track interativa. Desenvolvido em JavaScript client-side puro com Web Audio API para síntese e processamento de som no navegador, eliminando custos de infraestrutura.",
    link: "guitar/", // Substitua pela URL final do seu app de guitarra
    tecnologias: ["Vanilla JS", "Web Audio API", "CSS Grid", "Audio Synthesis"]
  },
  {
    id: "LOG #002",
    titulo: "MANOLABS MIDI CONTROLLER",
    descricao: "Protótipo de controlador MIDI físico personalizado. Arquitetura de hardware baseada em Raspberry Pi, firmware embarcado em MicroPython e case projetado e impresso em 3D para integração nativa com DAWs profissionais.",
    link: "#",
    tecnologias: ["Raspberry Pi", "MicroPython", "3D Printing", "CAD Modeling"]
  },
  {
    id: "LOG #003",
    titulo: "IA AUTOMATIONS PACK",
    descricao: "Orquestração de agentes inteligentes assíncronos e pipelines automatizados. Integração avançada de LLMs e APIs focada em automação de tarefas repetitivas, extração de dados e geração de landing pages otimizadas.",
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