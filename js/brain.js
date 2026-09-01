/**
 * ==========================================================
 * brain.js — 3D MINIMALIST NEURAL BRAIN SIMULATION
 * ManoLabs / Paleta Oficial: #F207A0, #0F5CBF, #00E5FF, #312F73
 * 
 * Simulação de Segundo Cérebro: menor densidade, pontos maiores,
 * conexões sinápticas limpas, pulsos suaves e rotação 3D interativa.
 * ==========================================================
 */

class NeuralBrain {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.nodes = [];
    this.connections = [];
    this.pulses = [];
    
    // Physics & Camera parameters
    this.focalLength = 500;
    this.baseRadius = 160;
    this.rotX = 0.12;
    this.rotY = 0.25;
    this.targetRotX = 0.12;
    this.targetRotY = 0.25;
    this.autoRotateSpeed = 0.0025;
    
    // Mouse state
    this.mouse = {
      x: -9999,
      y: -9999,
      isHovered: false,
      normalizedX: 0,
      normalizedY: 0
    };
    
    // Accent colors palette (Official ManoLabs Brand)
    this.accentColors = [
      '#00E5FF', // Digital Cyan
      '#0F5CBF', // Electric Blue
      '#F207A0', // ManoLabs Magenta
      '#312F73', // Deep Indigo
      '#FFFFFF'  // Pure White Signal
    ];

    this.init();
  }

  init() {
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());

    this.buildBrainGeometry();
    this.buildSynapticConnections();
    this.initEventListeners();
    this.startPulseGenerator();

    this.animate = this.animate.bind(this);
    requestAnimationFrame(this.animate);
  }

  handleResize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    
    this.width = rect.width;
    this.height = Math.max(rect.height, 420);
    
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    
    this.ctx.scale(dpr, dpr);
    
    // Responsive scale
    if (this.width < 480) {
      this.baseRadius = 125;
      this.focalLength = 380;
    } else if (this.width < 768) {
      this.baseRadius = 150;
      this.focalLength = 440;
    } else {
      this.baseRadius = 185;
      this.focalLength = 520;
    }
  }

  buildBrainGeometry() {
    this.nodes = [];
    // Densidade reduzida: ~120 pontos para visual minimalista e limpo
    const totalPoints = 124;
    
    for (let i = 0; i < totalPoints; i++) {
      const hemisphere = i % 2 === 0 ? -1 : 1;
      
      const phi = Math.acos(1 - 2 * (i + 0.5) / totalPoints);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      
      let u = Math.sin(phi) * Math.cos(theta);
      let v = Math.cos(phi);
      let w = Math.sin(phi) * Math.sin(theta);
      
      // Separação dos hemisférios
      let posX = (Math.abs(u) * 0.86 + 0.12) * hemisphere;
      let posY = v * 0.82;
      let posZ = w * 1.15;
      
      // Cerebelo e base
      if (posY < -0.2) {
        posX *= 0.88;
        if (posZ < -0.1) {
          posY -= 0.08;
          posZ -= 0.04;
        }
      }
      
      // Lobo frontal
      if (posZ > 0.3) {
        posY *= 0.96;
        posX *= 1.04;
      }
      
      // Dobras anatômicas sutis
      const gyrusFreq = 5.0;
      const fold = Math.sin(posX * gyrusFreq) * Math.cos(posY * gyrusFreq) * Math.sin(posZ * gyrusFreq) * 0.06;
      
      posX += fold * posX;
      posY += fold * posY;
      posZ += fold * posZ;
      
      const isInternal = Math.random() < 0.15;
      const scaleMultiplier = isInternal ? (0.4 + Math.random() * 0.35) : (0.94 + Math.random() * 0.12);

      // Pontos maiores e mais nítidos
      const baseRadiusNode = isInternal ? 2.6 : (3.4 + Math.random() * 1.8);

      const node = {
        baseX: posX * scaleMultiplier,
        baseY: -posY * scaleMultiplier,
        baseZ: posZ * scaleMultiplier,
        
        currentX: posX * scaleMultiplier,
        currentY: -posY * scaleMultiplier,
        currentZ: posZ * scaleMultiplier,
        
        vx: 0,
        vy: 0,
        vz: 0,
        
        screenX: 0,
        screenY: 0,
        screenZ: 0,
        scale: 1,
        
        radius: baseRadiusNode,
        hemisphere: hemisphere,
        isInternal: isInternal,
        activity: Math.random() * 0.25,
        baseColor: isInternal ? 'rgba(30, 41, 59, 0.75)' : 'rgba(0, 229, 255, 0.85)',
        activeColor: this.accentColors[Math.floor(Math.random() * this.accentColors.length)],
        flash: 0
      };

      this.nodes.push(node);
    }
  }

  buildSynapticConnections() {
    this.connections = [];
    const maxDist = 0.38;
    const maxConnectionsPerNode = 4;
    const connCounts = new Array(this.nodes.length).fill(0);

    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        if (connCounts[i] >= maxConnectionsPerNode || connCounts[j] >= maxConnectionsPerNode) continue;

        const nodeA = this.nodes[i];
        const nodeB = this.nodes[j];

        const sameHemi = nodeA.hemisphere === nodeB.hemisphere;
        const isBridge = Math.abs(nodeA.baseX) < 0.26 && Math.abs(nodeB.baseX) < 0.26 && Math.abs(nodeA.baseY) < 0.28;

        if (sameHemi || isBridge) {
          const dx = nodeA.baseX - nodeB.baseX;
          const dy = nodeA.baseY - nodeB.baseY;
          const dz = nodeA.baseZ - nodeB.baseZ;
          const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

          if (dist < maxDist) {
            this.connections.push({
              from: i,
              to: j,
              dist: dist,
              maxDist: maxDist,
              weight: 1 - (dist / maxDist)
            });
            connCounts[i]++;
            connCounts[j]++;
          }
        }
      }
    }
  }

  initEventListeners() {
    const parent = this.canvas.parentElement;
    if (!parent) return;

    const onMove = (clientX, clientY) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = clientX - rect.left;
      this.mouse.y = clientY - rect.top;
      this.mouse.isHovered = true;

      this.mouse.normalizedX = (this.mouse.x / this.width) * 2 - 1;
      this.mouse.normalizedY = (this.mouse.y / this.height) * 2 - 1;

      this.targetRotY = this.mouse.normalizedX * 0.65;
      this.targetRotX = -this.mouse.normalizedY * 0.35;
    };

    parent.addEventListener('mousemove', (e) => {
      onMove(e.clientX, e.clientY);
    });

    parent.addEventListener('mouseleave', () => {
      this.mouse.isHovered = false;
      this.mouse.x = -9999;
      this.mouse.y = -9999;
    });

    parent.addEventListener('click', () => {
      this.triggerSynapticBurst(10);
    });

    parent.addEventListener('touchmove', (e) => {
      if (e.touches.length > 0) {
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    parent.addEventListener('touchend', () => {
      this.mouse.isHovered = false;
      this.mouse.x = -9999;
      this.mouse.y = -9999;
    });
  }

  startPulseGenerator() {
    setInterval(() => {
      if (this.connections.length === 0) return;
      
      if (this.pulses.length < 18) {
        const conn = this.connections[Math.floor(Math.random() * this.connections.length)];
        if (conn) {
          this.pulses.push({
            conn: conn,
            progress: 0,
            speed: 0.016 + Math.random() * 0.02,
            color: this.accentColors[Math.floor(Math.random() * this.accentColors.length)],
            size: 2.8 + Math.random() * 1.5,
            forward: Math.random() > 0.5
          });
        }
      }
    }, 180);
  }

  triggerSynapticBurst(count = 8) {
    for (let k = 0; k < count; k++) {
      const conn = this.connections[Math.floor(Math.random() * this.connections.length)];
      if (!conn) continue;
      this.pulses.push({
        conn: conn,
        progress: 0,
        speed: 0.025 + Math.random() * 0.03,
        color: this.accentColors[Math.floor(Math.random() * this.accentColors.length)],
        size: 3.2 + Math.random() * 1.8,
        forward: Math.random() > 0.5
      });
      this.nodes[conn.from].flash = 0.8;
      this.nodes[conn.to].flash = 0.8;
    }
  }

  updatePhysics() {
    if (!this.mouse.isHovered) {
      this.targetRotY += this.autoRotateSpeed;
      this.targetRotX = Math.sin(Date.now() * 0.0008) * 0.08;
    }

    this.rotX += (this.targetRotX - this.rotX) * 0.05;
    this.rotY += (this.targetRotY - this.rotY) * 0.05;

    const cosY = Math.cos(this.rotY);
    const sinY = Math.sin(this.rotY);
    const cosX = Math.cos(this.rotX);
    const sinX = Math.sin(this.rotX);

    const centerX = this.width * 0.5;
    const centerY = this.height * 0.48;
    const mouseRadius = 85;

    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];

      const k = 0.1;
      const damping = 0.84;

      const fx = (node.baseX - node.currentX) * k;
      const fy = (node.baseY - node.currentY) * k;
      const fz = (node.baseZ - node.currentZ) * k;

      node.vx = (node.vx + fx) * damping;
      node.vy = (node.vy + fy) * damping;
      node.vz = (node.vz + fz) * damping;

      node.currentX += node.vx;
      node.currentY += node.vy;
      node.currentZ += node.vz;

      if (node.flash > 0) {
        node.flash = Math.max(0, node.flash - 0.025);
      }

      const worldX = node.currentX * this.baseRadius;
      const worldY = node.currentY * this.baseRadius;
      const worldZ = node.currentZ * this.baseRadius;

      const x1 = worldX * cosY + worldZ * sinY;
      const z1 = -worldX * sinY + worldZ * cosY;

      const y2 = worldY * cosX - z1 * sinX;
      const z2 = worldY * sinX + z1 * cosX;

      const depth = this.focalLength + z2;
      const scale = depth > 0 ? this.focalLength / depth : 1;

      node.screenX = centerX + x1 * scale;
      node.screenY = centerY + y2 * scale;
      node.screenZ = z2;
      node.scale = scale;

      if (this.mouse.isHovered) {
        const dx = node.screenX - this.mouse.x;
        const dy = node.screenY - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouseRadius && dist > 1) {
          const force = (1 - dist / mouseRadius) * 0.025;
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;
          node.flash = Math.min(0.8, node.flash + force * 1.5);
        }
      }
    }

    for (let p = this.pulses.length - 1; p >= 0; p--) {
      const pulse = this.pulses[p];
      pulse.progress += pulse.speed;

      if (pulse.progress >= 1.0) {
        const targetIndex = pulse.forward ? pulse.conn.to : pulse.conn.from;
        if (this.nodes[targetIndex]) {
          this.nodes[targetIndex].flash = 0.6;
        }
        this.pulses.splice(p, 1);
      }
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Linhas de Conexão Sinápticas Finas e Sutis
    for (let i = 0; i < this.connections.length; i++) {
      const conn = this.connections[i];
      const nodeA = this.nodes[conn.from];
      const nodeB = this.nodes[conn.to];

      const avgZ = (nodeA.screenZ + nodeB.screenZ) * 0.5;
      const depthAlpha = Math.max(0.08, Math.min(0.5, (avgZ + this.baseRadius) / (this.baseRadius * 2)));
      const baseAlpha = conn.weight * depthAlpha * 0.6;

      const flashAlpha = Math.max(nodeA.flash, nodeB.flash) * 0.6;
      const finalAlpha = Math.min(0.85, baseAlpha + flashAlpha);

      this.ctx.beginPath();
      this.ctx.moveTo(nodeA.screenX, nodeA.screenY);
      this.ctx.lineTo(nodeB.screenX, nodeB.screenY);

      if (flashAlpha > 0.1) {
        this.ctx.strokeStyle = `rgba(0, 229, 255, ${finalAlpha})`;
        this.ctx.lineWidth = 1.0;
      } else {
        this.ctx.strokeStyle = `rgba(15, 92, 191, ${finalAlpha * 0.7})`;
        this.ctx.lineWidth = 0.75;
      }
      this.ctx.stroke();
    }

    // 2. Pulsos de Sinal Suaves
    for (let p = 0; p < this.pulses.length; p++) {
      const pulse = this.pulses[p];
      const nodeA = this.nodes[pulse.forward ? pulse.conn.from : pulse.conn.to];
      const nodeB = this.nodes[pulse.forward ? pulse.conn.to : pulse.conn.from];

      const px = nodeA.screenX + (nodeB.screenX - nodeA.screenX) * pulse.progress;
      const py = nodeA.screenY + (nodeB.screenY - nodeA.screenY) * pulse.progress;
      const pScale = (nodeA.scale + nodeB.scale) * 0.5;

      // Glow sutil
      const glowGrad = this.ctx.createRadialGradient(px, py, 0, px, py, pulse.size * 2.2 * pScale);
      glowGrad.addColorStop(0, pulse.color);
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      this.ctx.fillStyle = glowGrad;
      this.ctx.beginPath();
      this.ctx.arc(px, py, pulse.size * 2.2 * pScale, 0, Math.PI * 2);
      this.ctx.fill();

      // Ponto do pulso
      this.ctx.fillStyle = '#ffffff';
      this.ctx.beginPath();
      this.ctx.arc(px, py, pulse.size * 0.7 * pScale, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // 3. Nós Neurais Maiores com Alto Contraste e Luz Suave
    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      const r = node.radius * node.scale;
      
      const depthFactor = Math.max(0.3, Math.min(1.0, (node.screenZ + this.baseRadius * 1.2) / (this.baseRadius * 2.4)));

      if (node.flash > 0.05) {
        const haloGrad = this.ctx.createRadialGradient(node.screenX, node.screenY, 0, node.screenX, node.screenY, r * 2.8);
        haloGrad.addColorStop(0, node.activeColor);
        haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        this.ctx.fillStyle = haloGrad;
        this.ctx.beginPath();
        this.ctx.arc(node.screenX, node.screenY, r * 2.8, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(node.screenX, node.screenY, r * 1.1, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        // Cor do nó
        this.ctx.fillStyle = node.isInternal 
          ? `rgba(71, 85, 105, ${depthFactor * 0.7})` 
          : `rgba(0, 229, 255, ${depthFactor * 0.85})`;

        this.ctx.beginPath();
        this.ctx.arc(node.screenX, node.screenY, Math.max(1.5, r), 0, Math.PI * 2);
        this.ctx.fill();

        // Ponto de brilho central
        if (!node.isInternal && node.screenZ > 0 && depthFactor > 0.6) {
          this.ctx.fillStyle = `rgba(255, 255, 255, ${depthFactor * 0.9})`;
          this.ctx.beginPath();
          this.ctx.arc(node.screenX - r * 0.25, node.screenY - r * 0.25, r * 0.35, 0, Math.PI * 2);
          this.ctx.fill();
        }
      }
    }
  }

  animate() {
    this.updatePhysics();
    this.render();
    requestAnimationFrame(this.animate);
  }
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('brainCanvas')) {
    window.neuralBrain = new NeuralBrain('brainCanvas');
  }
});

