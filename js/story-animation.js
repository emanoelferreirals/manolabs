/**
 * ==========================================================
 * story-animation.js — ANIMAÇÃO DA SOBRECARGA AO SEGUNDO CÉREBRO
 * ManoLabs / Antigravity Style Creative Engineering
 * 
 * Narrativa:
 * 1. O Caos / Sobrecarga: Boneco triste olhando para cima e pros lados,
 *    cercado de caixas/abas caóticas conectadas à sua cabeça por fios tensos.
 * 2. A Síntese: As caixas convergem para o centro, colapsam e se transformam
 *    em nós e conexões sinápticas que desenham a silhueta de um Segundo Cérebro.
 * 3. O Alívio / Segundo Cérebro: O cérebro holográfico flutua até a palma da
 *    mão estendida do boneco, ele fica feliz, sorrindo e em paz.
 * ==========================================================
 */

class TransformationStory {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    // Timeline state: 0 to 1
    // 0.00 -> 0.35 : Fase 1 (Sobrecarga / Caos)
    // 0.35 -> 0.60 : Fase 2 (Síntese & Formação do Cérebro)
    // 0.60 -> 0.95 : Fase 3 (Segundo Cérebro na Mão / Felicidade)
    // 0.95 -> 1.00 : Loop suave de retorno
    this.time = 0;
    this.speed = 0.0016; // Ciclo de aprox. 10 segundos
    this.isPaused = false;
    this.manualPhase = null;

    // Dados das Abas / Caixas flutuantes
    this.boxLabels = [
      { text: 'Contrato #4820', icon: '📄', color: '#00E5FF' },
      { text: 'Planilha Financeira', icon: '📊', color: '#0F5CBF' },
      { text: 'WhatsApp: 42 msgs', icon: '💬', color: '#097341' },
      { text: 'Prazo Entrega 18h', icon: '⏰', color: '#F207A0' },
      { text: 'Editais & Licitações', icon: '⚖️', color: '#312F73' },
      { text: 'E-mails Urgentes', icon: '✉️', color: '#00E5FF' },
      { text: 'Notas & Reuniões', icon: '📝', color: '#0F5CBF' },
      { text: 'Banco de Dados', icon: '🗄️', color: '#097341' },
      { text: 'Alertas Pendentes', icon: '🔔', color: '#F207A0' },
      { text: 'Sprint & Código', icon: '⚙️', color: '#00E5FF' }
    ];

    this.boxes = [];
    this.brainNodes = [];
    this.brainEdges = [];
    this.particles = [];

    // Estado do Personagem
    this.character = {
      x: 0,
      y: 0,
      eyeLookAngle: 0,
      lookTimer: 0,
      blinkTimer: 0,
      isBlinking: false,
      happyScore: 0 // 0 = triste, 1 = super feliz
    };

    this.init();
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    this.initBoxes();
    this.initBrainShape();
    this.initControls();

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  handleResize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;

    const rect = parent.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.width = rect.width;
    this.height = Math.max(rect.height, 500);

    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    this.ctx.scale(this.dpr, this.dpr);

    // Posiciona o personagem no terço inferior central
    this.character.x = this.width * 0.44;
    this.character.y = this.height * 0.72;

    this.updateBoxTargetPositions();
  }

  initBoxes() {
    this.boxes = [];
    const count = this.boxLabels.length;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const dist = 140 + (i % 3) * 35;

      this.boxes.push({
        label: this.boxLabels[i].text,
        icon: this.boxLabels[i].icon,
        color: this.boxLabels[i].color,
        angle: angle,
        baseDist: dist,
        currentX: 0,
        currentY: 0,
        targetX: 0,
        targetY: 0,
        vx: 0,
        vy: 0,
        scale: 1,
        alpha: 1,
        floatPhase: Math.random() * Math.PI * 2,
        floatSpeed: 0.03 + Math.random() * 0.02
      });
    }

    this.updateBoxTargetPositions();
  }

  updateBoxTargetPositions() {
    const charX = this.character.x;
    const charHeadY = this.character.y - 110;

    const rx = Math.min(this.width * 0.38, 280);
    const ry = Math.min(this.height * 0.32, 160);

    this.boxes.forEach((box, i) => {
      const angle = (i / this.boxes.length) * Math.PI * 2 - Math.PI / 2;
      box.orbitX = charX + Math.cos(angle) * rx;
      box.orbitY = charHeadY + Math.sin(angle) * ry - 20;

      if (box.currentX === 0) {
        box.currentX = box.orbitX;
        box.currentY = box.orbitY;
      }
    });
  }

  initBrainShape() {
    // Nós que formam a silhueta 2D/3D elegante do cérebro
    this.brainNodes = [];
    this.brainEdges = [];

    const numPoints = 28;
    for (let i = 0; i < numPoints; i++) {
      const t = (i / numPoints) * Math.PI * 2;
      // Forma cardióide / lobos cerebrais
      const hemisphere = Math.cos(t) >= 0 ? 1 : -1;
      const x = Math.sin(t) * 38 + hemisphere * 6;
      const y = -Math.cos(t) * 28 + Math.sin(t * 3) * 4;

      this.brainNodes.push({
        relX: x,
        relY: y,
        currentX: 0,
        currentY: 0,
        radius: 3.2,
        flash: 0,
        color: i % 3 === 0 ? '#00E5FF' : (i % 3 === 1 ? '#0F5CBF' : '#F207A0')
      });
    }

    // Adiciona alguns nós internos
    for (let k = 0; k < 8; k++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * 20;
      this.brainNodes.push({
        relX: Math.cos(angle) * r,
        relY: Math.sin(angle) * r,
        currentX: 0,
        currentY: 0,
        radius: 2.5,
        flash: 0,
        color: '#FFFFFF'
      });
    }

    // Cria conexões entre nós próximos
    for (let a = 0; a < this.brainNodes.length; a++) {
      for (let b = a + 1; b < this.brainNodes.length; b++) {
        const dx = this.brainNodes[a].relX - this.brainNodes[b].relX;
        const dy = this.brainNodes[a].relY - this.brainNodes[b].relY;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 26) {
          this.brainEdges.push({ from: a, to: b, dist: d });
        }
      }
    }
  }

  initControls() {
    const btnChaos = document.getElementById('btnStoryChaos');
    const btnSynthesis = document.getElementById('btnStorySynthesis');
    const btnBrain = document.getElementById('btnStoryBrain');
    const btnToggle = document.getElementById('btnStoryTogglePlay');

    if (btnChaos) {
      btnChaos.addEventListener('click', () => {
        this.time = 0.15;
        this.updateButtons(btnChaos);
      });
    }
    if (btnSynthesis) {
      btnSynthesis.addEventListener('click', () => {
        this.time = 0.48;
        this.updateButtons(btnSynthesis);
      });
    }
    if (btnBrain) {
      btnBrain.addEventListener('click', () => {
        this.time = 0.78;
        this.updateButtons(btnBrain);
      });
    }
    if (btnToggle) {
      btnToggle.addEventListener('click', () => {
        this.isPaused = !this.isPaused;
        btnToggle.textContent = this.isPaused ? '▶ Continuar' : '⏸ Pausar';
      });
    }
  }

  updateButtons(activeBtn) {
    const buttons = document.querySelectorAll('.story-control-btn');
    buttons.forEach(b => b.classList.remove('active'));
    if (activeBtn) activeBtn.classList.add('active');
  }

  updateTimeline() {
    if (!this.isPaused) {
      this.time += this.speed;
      if (this.time >= 1) this.time = 0;
    }

    // Sincroniza o status visual
    const statusText = document.getElementById('storyLiveStatus');
    const progressFill = document.getElementById('storyProgressFill');

    if (progressFill) {
      progressFill.style.width = `${(this.time * 100).toFixed(1)}%`;
    }

    if (statusText) {
      const btnChaos = document.getElementById('btnStoryChaos');
      const btnSynthesis = document.getElementById('btnStorySynthesis');
      const btnBrain = document.getElementById('btnStoryBrain');

      if (this.time < 0.35) {
        statusText.innerHTML = '<span class="badge-dot" style="background:#F207A0;box-shadow:0 0 8px #F207A0;"></span> SOBRECARGA MENTAL // 10 FLUXOS DESCONEXOS';
        statusText.style.color = '#F207A0';
        if (!this.isPaused && btnChaos) this.updateButtons(btnChaos);
      } else if (this.time < 0.60) {
        statusText.innerHTML = '<span class="badge-dot" style="background:#00E5FF;box-shadow:0 0 8px #00E5FF;"></span> SÍNTESE EM ANDAMENTO // CONVERGINDO DADOS';
        statusText.style.color = '#00E5FF';
        if (!this.isPaused && btnSynthesis) this.updateButtons(btnSynthesis);
      } else {
        statusText.innerHTML = '<span class="badge-dot" style="background:#097341;box-shadow:0 0 8px #097341;"></span> SEGUNDO CÉREBRO ATIVO // CLAREZA NA PALMA DA MÃO';
        statusText.style.color = '#34d399';
        if (!this.isPaused && btnBrain) this.updateButtons(btnBrain);
      }
    }
  }

  updateCharacterState() {
    // Transição suave de felicidade (0 a 1)
    let targetHappy = 0;
    if (this.time >= 0.60 && this.time < 0.95) {
      targetHappy = 1;
    } else if (this.time >= 0.35 && this.time < 0.60) {
      targetHappy = (this.time - 0.35) / 0.25;
    } else if (this.time >= 0.95) {
      targetHappy = 1 - (this.time - 0.95) / 0.05;
    }

    this.character.happyScore += (targetHappy - this.character.happyScore) * 0.08;

    // Movimento dos olhos: na fase triste olha de um lado pro outro e pra cima
    this.character.lookTimer += 0.03;
    if (this.character.happyScore < 0.5) {
      // Olhando agitado pra cima e pros lados
      this.character.eyeLookAngle = Math.sin(this.character.lookTimer * 2.5) * 0.7 - 0.4;
      this.character.eyeLookDistance = 3.5 + Math.cos(this.character.lookTimer * 3.5) * 2;
    } else {
      // Olhando suavemente para a mão estendida
      this.character.eyeLookAngle = 0.55; // Direcionado para a direita/mão
      this.character.eyeLookDistance = 4;
    }

    // Piscar de olhos periódico
    this.character.blinkTimer += 0.02;
    if (this.character.blinkTimer > 3.5) {
      this.character.isBlinking = true;
      if (this.character.blinkTimer > 3.7) {
        this.character.isBlinking = false;
        this.character.blinkTimer = 0;
      }
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    const charX = this.character.x;
    const charY = this.character.y;
    const charHeadY = charY - 95;

    // Posição da mão direita estendida
    const handX = charX + 68;
    const handY = charY - 60;

    // Centro de convergência do cérebro
    const brainGatherX = charX + 35;
    const brainGatherY = charHeadY - 70;

    // Posição final do cérebro na mão
    const brainHandX = handX;
    const brainHandY = handY - 45;

    // ==========================================================
    // 1. LINHAS DE CONEXÃO CAÓTICAS (FASE 1: SOBRECARGA)
    // ==========================================================
    if (this.time < 0.60) {
      const chaosAlpha = this.time < 0.35 
        ? 0.55 
        : (1 - (this.time - 0.35) / 0.25) * 0.55;

      this.boxes.forEach((box, i) => {
        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.setLineDash([4, 4]);
        this.ctx.lineWidth = 1.2;
        this.ctx.strokeStyle = `rgba(242, 7, 160, ${chaosAlpha * 0.6})`;

        // Linha bezier curva conectada à cabeça do personagem
        const midX = (box.currentX + charX) * 0.5 + Math.sin(Date.now() * 0.003 + i) * 15;
        const midY = (box.currentY + charHeadY) * 0.5 - 20;

        this.ctx.moveTo(charX, charHeadY);
        this.ctx.quadraticCurveTo(midX, midY, box.currentX, box.currentY);
        this.ctx.stroke();
        this.ctx.restore();
      });
    }

    // ==========================================================
    // 2. ATUALIZAÇÃO E DESENHO DAS CAIXAS / ABAS
    // ==========================================================
    this.boxes.forEach((box, i) => {
      box.floatPhase += box.floatSpeed;

      let targetX, targetY, targetScale, targetAlpha;

      if (this.time < 0.35) {
        // FASE 1: Flutuando caoticamente em órbita
        const floatOffsetX = Math.cos(box.floatPhase) * 12;
        const floatOffsetY = Math.sin(box.floatPhase) * 12;
        targetX = box.orbitX + floatOffsetX;
        targetY = box.orbitY + floatOffsetY;
        targetScale = 1.0;
        targetAlpha = 1.0;
      } else if (this.time < 0.60) {
        // FASE 2: Convergindo para o ponto central de síntese
        const t = (this.time - 0.35) / 0.25;
        const easeT = t * t * (3 - 2 * t);
        targetX = box.orbitX + (brainGatherX - box.orbitX) * easeT;
        targetY = box.orbitY + (brainGatherY - box.orbitY) * easeT;
        targetScale = 1 - easeT * 0.85;
        targetAlpha = 1 - easeT;
      } else {
        // FASE 3: Desapareceram / Fundidas no Cérebro
        targetX = brainHandX;
        targetY = brainHandY;
        targetScale = 0;
        targetAlpha = 0;
      }

      box.currentX += (targetX - box.currentX) * 0.12;
      box.currentY += (targetY - box.currentY) * 0.12;
      box.scale += (targetScale - box.scale) * 0.12;
      box.alpha += (targetAlpha - box.alpha) * 0.12;

      if (box.alpha > 0.02 && box.scale > 0.05) {
        this.drawFloatingBox(box);
      }
    });

    // ==========================================================
    // 3. DESENHO DO PERSONAGEM (CORPO, ROSTO, BRAÇOS & EXPRESSÃO)
    // ==========================================================
    this.drawCharacter(charX, charY, charHeadY, handX, handY);

    // ==========================================================
    // 4. DESENHO DO SEGUNDO CÉREBRO CONSOLIDADO (FASE 2 & 3)
    // ==========================================================
    if (this.time >= 0.35) {
      let brainCenterTargetX, brainCenterTargetY, brainScale, brainAlpha;

      if (this.time < 0.60) {
        // Nascendo no centro
        const t = (this.time - 0.35) / 0.25;
        brainCenterTargetX = brainGatherX;
        brainCenterTargetY = brainGatherY;
        brainScale = t * 1.1;
        brainAlpha = t;
      } else if (this.time < 0.95) {
        // Descendo suavemente até a palma da mão
        const t = Math.min(1, (this.time - 0.60) / 0.15);
        const easeT = t * (2 - t);
        brainCenterTargetX = brainGatherX + (brainHandX - brainGatherX) * easeT;
        brainCenterTargetY = brainGatherY + (brainHandY - brainGatherY) * easeT;
        // Flutua suavemente na mão
        brainCenterTargetY += Math.sin(Date.now() * 0.004) * 5;
        brainScale = 1.0;
        brainAlpha = 1.0;
      } else {
        // Fade out no loop final
        const t = (this.time - 0.95) / 0.05;
        brainCenterTargetX = brainHandX;
        brainCenterTargetY = brainHandY;
        brainScale = 1 - t;
        brainAlpha = 1 - t;
      }

      this.drawBrainObject(brainCenterTargetX, brainCenterTargetY, brainScale, brainAlpha);
    }
  }

  drawFloatingBox(box) {
    this.ctx.save();
    this.ctx.translate(box.currentX, box.currentY);
    this.ctx.scale(box.scale, box.scale);
    this.ctx.globalAlpha = box.alpha;

    const boxW = 145;
    const boxH = 34;

    // Fundo do card translúcido
    this.ctx.fillStyle = 'rgba(12, 16, 26, 0.92)';
    this.ctx.strokeStyle = box.color;
    this.ctx.lineWidth = 1.2;

    this.ctx.beginPath();
    this.ctx.roundRect(-boxW / 2, -boxH / 2, boxW, boxH, 6);
    this.ctx.fill();
    this.ctx.stroke();

    // Glow suave
    this.ctx.shadowColor = box.color;
    this.ctx.shadowBlur = 10;

    // Ícone e Texto
    this.ctx.shadowBlur = 0;
    this.ctx.font = '12px "JetBrains Mono", monospace';
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'middle';

    this.ctx.fillText(`${box.icon} ${box.label}`, -boxW / 2 + 10, 0);

    this.ctx.restore();
  }

  drawCharacter(x, y, headY, handX, handY) {
    const isHappy = this.character.happyScore;

    this.ctx.save();

    // Sombra do chão
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    this.ctx.beginPath();
    this.ctx.ellipse(x, y + 10, 45, 12, 0, 0, Math.PI * 2);
    this.ctx.fill();

    // Linhas do Corpo (Tronco)
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 4.5;
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';

    // Pernas
    this.ctx.beginPath();
    // Perna Esquerda
    this.ctx.moveTo(x - 12, y - 35);
    this.ctx.lineTo(x - 14, y);
    // Perna Direita
    this.ctx.moveTo(x + 12, y - 35);
    this.ctx.lineTo(x + 14, y);
    this.ctx.stroke();

    // Tronco
    this.ctx.beginPath();
    this.ctx.moveTo(x, y - 35);
    this.ctx.lineTo(x, headY + 28);
    this.ctx.stroke();

    // Braços
    // Braço Esquerdo
    this.ctx.beginPath();
    if (isHappy < 0.5) {
      // Braço tenso segurando a cabeça / cintura
      this.ctx.moveTo(x, headY + 38);
      this.ctx.lineTo(x - 28, headY + 60);
      this.ctx.lineTo(x - 18, headY + 85);
    } else {
      // Braço relaxado ao lado do corpo
      this.ctx.moveTo(x, headY + 38);
      this.ctx.lineTo(x - 22, headY + 65);
      this.ctx.lineTo(x - 20, headY + 90);
    }
    this.ctx.stroke();

    // Braço Direito (O que recebe o cérebro)
    this.ctx.beginPath();
    this.ctx.moveTo(x, headY + 38);
    if (isHappy < 0.5) {
      // Braço direito também tenso/caído
      this.ctx.lineTo(x + 28, headY + 60);
      this.ctx.lineTo(x + 18, headY + 85);
      this.ctx.stroke();
    } else {
      // Braço direito estendido com a palma para cima!
      const elbowX = x + 35;
      const elbowY = headY + 52;
      this.ctx.lineTo(elbowX, elbowY);
      this.ctx.lineTo(handX, handY);
      this.ctx.stroke();

      // Palma da Mão aberta
      this.ctx.beginPath();
      this.ctx.moveTo(handX - 8, handY);
      this.ctx.lineTo(handX + 8, handY);
      this.ctx.stroke();
    }

    // Cabeça
    const headRadius = 24;
    this.ctx.fillStyle = '#0C101A';
    this.ctx.strokeStyle = isHappy > 0.5 ? 'var(--color-cyan)' : 'rgba(255, 255, 255, 0.85)';
    this.ctx.lineWidth = 3.5;

    this.ctx.beginPath();
    this.ctx.arc(x, headY, headRadius, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    // ==========================================
    // ROSTO & EXPRESSÃO (OLHOS & BOCA)
    // ==========================================
    const eyeOffsetX = 8;
    const eyeOffsetY = -2;

    // Posição dos olhos com base no olhar
    const lookDx = Math.cos(this.character.eyeLookAngle) * this.character.eyeLookDistance;
    const lookDy = Math.sin(this.character.eyeLookAngle) * this.character.eyeLookDistance;

    if (this.character.isBlinking) {
      // Olhos piscando (traço horizontal)
      this.ctx.lineWidth = 2.5;
      this.ctx.strokeStyle = '#FFFFFF';
      this.ctx.beginPath();
      this.ctx.moveTo(x - eyeOffsetX - 4, headY + eyeOffsetY);
      this.ctx.lineTo(x - eyeOffsetX + 4, headY + eyeOffsetY);
      this.ctx.moveTo(x + eyeOffsetX - 4, headY + eyeOffsetY);
      this.ctx.lineTo(x + eyeOffsetX + 4, headY + eyeOffsetY);
      this.ctx.stroke();
    } else if (isHappy > 0.5) {
      // Olhos Felizes (curvas sorridentes luminosas em ciano)
      this.ctx.strokeStyle = 'var(--color-cyan)';
      this.ctx.lineWidth = 2.8;
      this.ctx.beginPath();
      // Olho Esquerdo Feliz ^
      this.ctx.arc(x - eyeOffsetX, headY + eyeOffsetY + 2, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      // Olho Direito Feliz ^
      this.ctx.arc(x + eyeOffsetX, headY + eyeOffsetY + 2, 4.5, Math.PI * 1.1, Math.PI * 1.9);
      this.ctx.stroke();
    } else {
      // Olhos Preocupados / Olhando para cima e pros lados
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.beginPath();
      this.ctx.arc(x - eyeOffsetX + lookDx, headY + eyeOffsetY + lookDy, 3.2, 0, Math.PI * 2);
      this.ctx.arc(x + eyeOffsetX + lookDx, headY + eyeOffsetY + lookDy, 3.2, 0, Math.PI * 2);
      this.ctx.fill();

      // Sobrancelhas preocupadas
      this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
      this.ctx.lineWidth = 1.8;
      this.ctx.beginPath();
      this.ctx.moveTo(x - eyeOffsetX - 5, headY - 10);
      this.ctx.lineTo(x - eyeOffsetX + 3, headY - 7);
      this.ctx.moveTo(x + eyeOffsetX + 5, headY - 10);
      this.ctx.lineTo(x + eyeOffsetX - 3, headY - 7);
      this.ctx.stroke();
    }

    // Boca (Triste / Preocupada -> Feliz Sorridente)
    this.ctx.lineWidth = 2.5;
    this.ctx.strokeStyle = isHappy > 0.5 ? 'var(--color-cyan)' : '#FFFFFF';
    this.ctx.beginPath();

    if (isHappy > 0.5) {
      // Sorriso Feliz :)
      this.ctx.arc(x, headY + 6, 8, Math.PI * 0.15, Math.PI * 0.85);
    } else {
      // Boca Triste / Tensa :(
      this.ctx.arc(x, headY + 14, 7, Math.PI * 1.2, Math.PI * 1.8);
    }
    this.ctx.stroke();

    // Suor / Partículas de estresse na Fase 1
    if (isHappy < 0.3) {
      this.ctx.fillStyle = 'var(--color-cyan)';
      this.ctx.beginPath();
      this.ctx.arc(x + 18, headY - 12 + Math.sin(Date.now() * 0.01) * 3, 2, 0, Math.PI * 2);
      this.ctx.fill();
    }

    this.ctx.restore();
  }

  drawBrainObject(centerX, centerY, scale, alpha) {
    if (scale <= 0.01 || alpha <= 0.01) return;

    this.ctx.save();
    this.ctx.translate(centerX, centerY);
    this.ctx.scale(scale, scale);
    this.ctx.globalAlpha = alpha;

    // Aura de Luz / Glow
    const auraRadius = 60;
    const auraGrad = this.ctx.createRadialGradient(0, 0, 5, 0, 0, auraRadius);
    auraGrad.addColorStop(0, 'rgba(0, 229, 255, 0.45)');
    auraGrad.addColorStop(0.5, 'rgba(15, 92, 191, 0.25)');
    auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

    this.ctx.fillStyle = auraGrad;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, auraRadius, 0, Math.PI * 2);
    this.ctx.fill();

    // Anel orbital de energia
    this.ctx.strokeStyle = 'rgba(0, 229, 255, 0.6)';
    this.ctx.lineWidth = 1.2;
    this.ctx.beginPath();
    this.ctx.ellipse(0, 0, 48, 16, Math.PI * 0.15 + Date.now() * 0.002, 0, Math.PI * 2);
    this.ctx.stroke();

    // 1. Linhas Sinápticas do Cérebro
    this.brainEdges.forEach(edge => {
      const nodeA = this.brainNodes[edge.from];
      const nodeB = this.brainNodes[edge.to];

      this.ctx.strokeStyle = 'rgba(0, 229, 255, 0.65)';
      this.ctx.lineWidth = 1.2;
      this.ctx.beginPath();
      this.ctx.moveTo(nodeA.relX, nodeA.relY);
      this.ctx.lineTo(nodeB.relX, nodeB.relY);
      this.ctx.stroke();
    });

    // 2. Nós do Cérebro (Pontos Luminosos)
    this.brainNodes.forEach((node, idx) => {
      const pulse = Math.sin(Date.now() * 0.005 + idx) * 0.8;
      const r = Math.max(1.5, node.radius + pulse);

      this.ctx.fillStyle = node.color;
      this.ctx.shadowColor = node.color;
      this.ctx.shadowBlur = 8;

      this.ctx.beginPath();
      this.ctx.arc(node.relX, node.relY, r, 0, Math.PI * 2);
      this.ctx.fill();

      // Ponto de centro branco
      this.ctx.shadowBlur = 0;
      this.ctx.fillStyle = '#FFFFFF';
      this.ctx.beginPath();
      this.ctx.arc(node.relX, node.relY, r * 0.45, 0, Math.PI * 2);
      this.ctx.fill();
    });

    // Tag holográfica flutuante
    this.ctx.font = '10px "JetBrains Mono", monospace';
    this.ctx.fillStyle = 'var(--color-cyan)';
    this.ctx.textAlign = 'center';
    this.ctx.fillText('SEGUNDO CÉREBRO 2.0', 0, -42);

    this.ctx.restore();
  }

  animate() {
    this.updateTimeline();
    this.updateCharacterState();
    this.render();
    requestAnimationFrame(this.animate);
  }
}

// Auto-inicialização quando o DOM carregar
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('transformationCanvas')) {
    window.transformationStory = new TransformationStory('transformationCanvas');
  }
});
