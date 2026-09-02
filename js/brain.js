/**
 * ==========================================================
 * brain.js — REDE NEURAL (ATIVIDADE CEREBRAL)
 * ManoLabs / Visual Minimalista & Atividade Sináptica
 * 
 * Estrutura anatômica precisa da silhueta do cérebro em SVG,
 * com pulsos de atividade elétrica neural, disparos em cascata
 * e interatividade em tempo real ao toque / cursor.
 * ==========================================================
 */

class NeuralBrainActivity {
  constructor(svgId = 'brainSvg') {
    this.svg = document.getElementById(svgId);
    if (!this.svg) return;

    this.wireEls = [];
    this.nodeEls = [];
    this.edges = [];
    this.edgesSet = new Set();
    this.burstTimeout = null;
    this.lastHoverNode = -1;

    // 1. Layout de Nós Anatômicos (Silhueta Cerebral)
    this.nodes = [
      // Outer top contour
      { x: 495, y: 150, r: 9 }, { x: 560, y: 148, r: 5 }, { x: 625, y: 158, r: 6 }, { x: 685, y: 178, r: 5 },
      { x: 735, y: 172, r: 6 }, { x: 430, y: 158, r: 5 }, { x: 370, y: 180, r: 6 }, { x: 320, y: 210, r: 5 },
      { x: 280, y: 250, r: 6 }, { x: 245, y: 290, r: 5 },

      // Frontal lobe left contour
      { x: 210, y: 335, r: 11, glow: true }, { x: 190, y: 385, r: 6 }, { x: 180, y: 430, r: 6 },
      { x: 185, y: 475, r: 5 }, { x: 205, y: 520, r: 11, glow: true }, { x: 235, y: 555, r: 6 },

      // Bottom-left contour
      { x: 270, y: 580, r: 5 }, { x: 310, y: 600, r: 6 }, { x: 355, y: 648, r: 5 }, { x: 400, y: 685, r: 6 },

      // Right contour (parietal/occipital)
      { x: 790, y: 200, r: 7 }, { x: 835, y: 230, r: 9 }, { x: 865, y: 275, r: 5 }, { x: 880, y: 320, r: 6 },
      { x: 895, y: 360, r: 6 }, { x: 870, y: 400, r: 5 }, { x: 855, y: 440, r: 8 }, { x: 895, y: 415, r: 6 },
      { x: 920, y: 445, r: 5 }, { x: 930, y: 490, r: 6 }, { x: 905, y: 530, r: 5 }, { x: 875, y: 565, r: 6 },
      { x: 830, y: 595, r: 5 }, { x: 790, y: 610, r: 6 },

      // Interior scattered small nodes (upper)
      { x: 330, y: 260, r: 5 }, { x: 380, y: 240, r: 6 }, { x: 430, y: 225, r: 5 }, { x: 480, y: 210, r: 6 },
      { x: 530, y: 215, r: 5 }, { x: 580, y: 205, r: 6 }, { x: 630, y: 215, r: 5 }, { x: 680, y: 225, r: 6 },
      { x: 355, y: 295, r: 5 }, { x: 410, y: 270, r: 5 },

      // Central hub cluster
      { x: 460, y: 345, r: 16, glow: true }, { x: 520, y: 400, r: 6 }, { x: 565, y: 325, r: 5 },
      { x: 610, y: 355, r: 5 }, { x: 660, y: 335, r: 8 }, { x: 585, y: 435, r: 18, glow: true },
      { x: 670, y: 390, r: 9, glow: true }, { x: 720, y: 400, r: 5 }, { x: 760, y: 365, r: 6 },
      { x: 800, y: 340, r: 6 }, { x: 800, y: 390, r: 8 },

      // Mid-lower interior
      { x: 300, y: 400, r: 6 }, { x: 340, y: 420, r: 5 }, { x: 380, y: 405, r: 5 }, { x: 420, y: 430, r: 5 },
      { x: 460, y: 410, r: 6 }, { x: 500, y: 450, r: 5 }, { x: 530, y: 480, r: 5 }, { x: 465, y: 490, r: 6 },
      { x: 420, y: 480, r: 5 }, { x: 370, y: 470, r: 6 }, { x: 330, y: 465, r: 5 }, { x: 290, y: 450, r: 6 },
      { x: 250, y: 430, r: 5 }, { x: 600, y: 490, r: 5 }, { x: 650, y: 470, r: 6 }, { x: 700, y: 450, r: 5 },
      { x: 740, y: 445, r: 6 }, { x: 610, y: 395, r: 5 },

      // Lower left temporal
      { x: 260, y: 490, r: 6 }, { x: 300, y: 510, r: 5 }, { x: 340, y: 535, r: 6 }, { x: 380, y: 555, r: 5 },
      { x: 420, y: 540, r: 6 }, { x: 460, y: 560, r: 5 }, { x: 500, y: 540, r: 6 },

      // Cerebellum / brainstem area (bottom right dense cluster)
      { x: 590, y: 600, r: 6 }, { x: 630, y: 615, r: 5 }, { x: 665, y: 600, r: 6 }, { x: 700, y: 625, r: 5 },
      { x: 735, y: 610, r: 6 }, { x: 770, y: 640, r: 9, glow: true }, { x: 805, y: 665, r: 6 },
      { x: 840, y: 650, r: 5 }, { x: 635, y: 650, r: 5 }, { x: 670, y: 665, r: 6 },
      { x: 610, y: 680, r: 5 }, { x: 645, y: 705, r: 6 }, { x: 685, y: 695, r: 5 }, { x: 720, y: 670, r: 6 },
      { x: 755, y: 690, r: 5 }, { x: 700, y: 730, r: 5 }, { x: 660, y: 740, r: 6 }, { x: 610, y: 720, r: 5 },
      { x: 575, y: 660, r: 6 }, { x: 545, y: 625, r: 5 }, { x: 520, y: 590, r: 6 }, { x: 490, y: 610, r: 5 },
      { x: 455, y: 600, r: 6 }, { x: 430, y: 625, r: 5 },

      // Scattered fill (densidade anatômica adicional)
      { x: 150, y: 400, r: 5 }, { x: 165, y: 445, r: 6 }, { x: 190, y: 480, r: 5 }, { x: 220, y: 500, r: 5 },
      { x: 230, y: 350, r: 5 }, { x: 160, y: 350, r: 4 }, { x: 140, y: 310, r: 5 },
      { x: 900, y: 475, r: 6 }, { x: 940, y: 470, r: 5 }, { x: 815, y: 475, r: 5 }, { x: 770, y: 500, r: 6 },
      { x: 800, y: 530, r: 5 }, { x: 750, y: 530, r: 6 }, { x: 710, y: 510, r: 5 }, { x: 665, y: 530, r: 6 },
      { x: 625, y: 545, r: 5 }
    ];

    // Atribuir IDs aos nós
    this.nodes.forEach((n, i) => n.id = i);

    this.init();
  }

  init() {
    this.buildConnections();
    this.renderSVG();
    this.initInteractivity();

    // Iniciar loop de bursts aleatórios
    setTimeout(() => this.randomBurst(), 400);
  }

  // Distância Euclidiana entre nós
  dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  // Adicionar aresta sem duplicação
  addEdge(i, j) {
    if (i === j) return;
    const key = i < j ? `${i}_${j}` : `${j}_${i}`;
    if (this.edgesSet.has(key)) return;
    this.edgesSet.add(key);
    this.edges.push([i, j]);
  }

  // 2. Construção da Rede de Conexões Sinápticas
  buildConnections() {
    this.edgesSet.clear();
    this.edges = [];

    this.nodes.forEach((n, i) => {
      const distances = this.nodes
        .map((m, j) => ({ j, d: this.dist(n, m) }))
        .filter(o => o.j !== i)
        .sort((a, b) => a.d - b.d);

      const k = 2 + (n.r > 9 ? 1 : 0); // Hubs recebem conexão extra
      for (let t = 0; t < k && t < distances.length; t++) {
        if (distances[t].d < 140) {
          this.addEdge(i, distances[t].j);
        }
      }
    });

    // Links tronco longitudinais manuais para coerência visual
    const trunkLinks = [
      [10, 36], [36, 42], [42, 46], [46, 63], [63, 72], [15, 58],
      [58, 42], [46, 66], [66, 77], [77, 88], [7, 42], [42, 20]
    ];

    trunkLinks.forEach(([a, b]) => {
      if (this.nodes[a] && this.nodes[b]) {
        this.addEdge(a, b);
      }
    });
  }

  // 3. Renderização Dinâmica no SVG
  renderSVG() {
    this.svg.innerHTML = '';
    this.wireEls = [];
    this.nodeEls = [];

    const svgNS = 'http://www.w3.org/2000/svg';

    // Renderizar fios (linhas)
    this.edges.forEach(([i, j]) => {
      const a = this.nodes[i];
      const b = this.nodes[j];
      const path = document.createElementNS(svgNS, 'line');
      path.setAttribute('x1', a.x);
      path.setAttribute('y1', a.y);
      path.setAttribute('x2', b.x);
      path.setAttribute('y2', b.y);
      path.setAttribute('class', 'wire');
      this.svg.appendChild(path);
      this.wireEls.push({ el: path, a: i, b: j });
    });

    // Renderizar nós (círculos)
    this.nodes.forEach(n => {
      const c = document.createElementNS(svgNS, 'circle');
      c.setAttribute('cx', n.x);
      c.setAttribute('cy', n.y);
      c.setAttribute('r', n.r);
      c.setAttribute('data-id', n.id);

      let cls = 'node';
      if (n.glow) cls += ' hub';
      else if (n.r <= 5) cls += ' small';
      c.setAttribute('class', cls);

      this.svg.appendChild(c);
      this.nodeEls.push(c);
    });
  }

  // Fios adjacentes a determinado nó
  adjacentWires(nodeIndex) {
    return this.wireEls.filter(w => w.a === nodeIndex || w.b === nodeIndex);
  }

  // 4. Disparo de Sinal Neural / Propagação
  fire(nodeIndex) {
    if (nodeIndex < 0 || nodeIndex >= this.nodeEls.length) return;

    const nodeEl = this.nodeEls[nodeIndex];
    nodeEl.classList.remove('pulse');
    void nodeEl.offsetWidth; // Restart da animação CSS
    nodeEl.classList.add('pulse');

    const wires = this.adjacentWires(nodeIndex);
    wires.forEach((w, idx) => {
      setTimeout(() => {
        w.el.classList.remove('active');
        void w.el.offsetWidth;
        w.el.classList.add('active');
        setTimeout(() => w.el.classList.remove('active'), 1400);

        // Propagação probabilística para nós vizinhos
        if (Math.random() < 0.52) {
          const neighbour = (w.a === nodeIndex) ? w.b : w.a;
          setTimeout(() => this.fireSmall(neighbour), 150);
        }
      }, idx * 90);
    });

    setTimeout(() => nodeEl.classList.remove('pulse'), 1800);
  }

  // Disparo secundário mais curto
  fireSmall(nodeIndex) {
    if (nodeIndex < 0 || nodeIndex >= this.nodeEls.length) return;
    const nodeEl = this.nodeEls[nodeIndex];
    nodeEl.classList.add('pulse');
    setTimeout(() => nodeEl.classList.remove('pulse'), 1200);
  }

  // Ciclo Contínuo de Atividade Cerebral
  randomBurst() {
    const bursts = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < bursts; i++) {
      setTimeout(() => {
        const idx = Math.floor(Math.random() * this.nodes.length);
        this.fire(idx);
      }, i * 220);
    }

    const next = 500 + Math.random() * 900;
    this.burstTimeout = setTimeout(() => this.randomBurst(), next);
  }

  // 5. Interatividade (Mouse / Touch)
  initInteractivity() {
    // Clique direto em qualquer nó
    this.nodeEls.forEach((el, idx) => {
      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this.fire(idx);
      });
      el.addEventListener('mouseenter', () => {
        if (this.lastHoverNode !== idx) {
          this.lastHoverNode = idx;
          this.fire(idx);
        }
      });
    });

    // Interação ao mover o mouse ou tocar na área do SVG
    this.svg.addEventListener('mousemove', (e) => {
      const rect = this.svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * 1024;
      const svgY = ((e.clientY - rect.top) / rect.height) * 838;

      let closestIdx = -1;
      let minDistance = 75; // Raio de influência do cursor

      for (let i = 0; i < this.nodes.length; i++) {
        const d = Math.hypot(this.nodes[i].x - svgX, this.nodes[i].y - svgY);
        if (d < minDistance) {
          minDistance = d;
          closestIdx = i;
        }
      }

      if (closestIdx !== -1 && closestIdx !== this.lastHoverNode) {
        this.lastHoverNode = closestIdx;
        this.fire(closestIdx);
      }
    });

    this.svg.addEventListener('mouseleave', () => {
      this.lastHoverNode = -1;
    });

    // Clique na área geral do SVG dispara 2 a 3 nós próximos
    this.svg.addEventListener('click', (e) => {
      const rect = this.svg.getBoundingClientRect();
      const svgX = ((e.clientX - rect.left) / rect.width) * 1024;
      const svgY = ((e.clientY - rect.top) / rect.height) * 838;

      const nearest = this.nodes
        .map((n, i) => ({ idx: i, d: Math.hypot(n.x - svgX, n.y - svgY) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);

      nearest.forEach((item, i) => {
        setTimeout(() => this.fire(item.idx), i * 120);
      });
    });
  }
}

// Inicialização automática quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('brainSvg')) {
    window.neuralBrain = new NeuralBrainActivity('brainSvg');
  }
});
