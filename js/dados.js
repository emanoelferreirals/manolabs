// js/dados.js

(function () {
  const BIO_DATA = {
    localizacao: "Sertão, PE // Setor Nordeste",
    especialidade: "Fullstack | Web & AI Automation | Cyber-Physical Systems",
    focoAtual: "Desenvolvimento de agentes de IA autônomos, ecossistemas web e engenharia de hardware."
  };

  const PROJECTS_DATA = [
    {
      id: "LOG #001",
      title: "ManoLabs Assistant",
      desc: "Assistente pessoal modular com processamento de linguagem natural para gerenciamento de tarefas, agenda e automações locais.",
      techs: ["Python", "OpenAI API", "Automação"]
    },
    {
      id: "LOG #002",
      title: "Controlador MIDI Inteligente",
      desc: "Hardware próprio para controle de efeitos e softwares musicais, combinando eletrônica embarcada, firmware customizado e fabricação digital.",
      techs: ["MicroPython", "ESP32", "Impressão 3D"]
    },
    {
      id: "LOG #003",
      title: "BasePublica",
      desc: "Plataforma para centralização e consulta simplificada de informações públicas, com foco em transparência e acessibilidade de dados.",
      techs: ["Next.js", "TypeScript", "Banco de Dados"]
    }
  ];

  function renderizarDados() {
    // Injetar Dados da Bio
    const locEl = document.getElementById("bioLocalizacao");
    const espEl = document.getElementById("bioEspecialidade");
    const focEl = document.getElementById("bioFoco");

    if (locEl) locEl.textContent = BIO_DATA.localizacao;
    if (espEl) espEl.textContent = BIO_DATA.especialidade;
    if (focEl) focEl.textContent = BIO_DATA.focoAtual;

    // Injetar Projetos
    const containerProjetos = document.getElementById("projectsContainer");
    if (!containerProjetos) return;

    containerProjetos.innerHTML = ""; // Limpa a estrutura existente

    PROJECTS_DATA.forEach(proj => {
      const card = document.createElement("div");
      card.className = "log-card";

      const tagsHtml = proj.techs.map(tech => `<span>${tech}</span>`).join("");

      card.innerHTML = `
        <div class="log-id">${proj.id}</div>
        <div class="log-title">${proj.title}</div>
        <p style="font-size: 0.9rem; opacity: 0.8;">${proj.desc}</p>
        <div class="tech-tags">
          ${tagsHtml}
        </div>
      `;
      containerProjetos.appendChild(card);
    });
  }

  // Executa se o DOM já estiver pronto, ou aguarda o evento de carregamento
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderizarDados);
  } else {
    renderizarDados();
  }
})();