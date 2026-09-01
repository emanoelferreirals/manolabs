/**
 * ==========================================================
 * brain.js — 3D INTERACTIVE NEURAL BRAIN SIMULATION
 * ManoLabs / Paleta Oficial: #F207A0, #0F5CBF, #097341, #312F73
 * 
 * Generates an anatomical 3D brain point cloud with cortical
 * gyri/sulci, synaptic network connections, action potential
 * signal pulses, 3D perspective projection, and interactive
 * mouse repulsion & orbit dynamics.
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
    this.focalLength = 480;
    this.baseRadius = 140;
    this.rotX = 0.15;
    this.rotY = -0.3;
    this.targetRotX = 0.15;
    this.targetRotY = -0.3;
    this.autoRotateSpeed = 0.0035;
    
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
      '#F207A0', // ManoLabs Magenta
      '#0F5CBF', // Electric Blue
      '#00E5FF', // Digital Cyan
      '#097341', // Emerald Green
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
    
    // Responsive scale (Aumentado para presença mais imponente)
    if (this.width < 480) {
      this.baseRadius = 135;
      this.focalLength = 390;
    } else if (this.width < 768) {
      this.baseRadius = 165;
      this.focalLength = 450;
    } else {
      this.baseRadius = 205;
      this.focalLength = 540;
    }
  }

  buildBrainGeometry() {
    this.nodes = [];
    const totalPoints = 380;
    
    // Anatomical Brain Generation using dual-hemisphere spherical coordinates
    for (let i = 0; i < totalPoints; i++) {
      // Choose hemisphere: -1 (left), +1 (right)
      const hemisphere = i % 2 === 0 ? -1 : 1;
      
      // Fibonacci sphere distribution modified for anatomical lobes
      const phi = Math.acos(1 - 2 * (i + 0.5) / totalPoints);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      
      // Ellipsoidal base deformation
      // X = lateral width, Y = vertical height, Z = frontal/occipital length
      let u = Math.sin(phi) * Math.cos(theta);
      let v = Math.cos(phi);
      let w = Math.sin(phi) * Math.sin(theta);
      
      // Separate hemispheres along the longitudinal fissure (X axis)
      let posX = (Math.abs(u) * 0.85 + 0.12) * hemisphere;
      let posY = v * 0.8;
      let posZ = w * 1.15; // Elongate front-to-back
      
      // Flatten bottom and shape cerebellum / temporal lobes
      if (posY < -0.2) {
        posX *= 0.85;
        if (posZ < -0.1) {
          // Cerebellum cluster
          posY -= 0.1;
          posZ -= 0.05;
        }
      }
      
      // Frontal lobe lift & widening
      if (posZ > 0.3) {
        posY *= 0.95;
        posX *= 1.05;
      }
      
      // Cortex surface perturbation (Gyri & Sulci folds)
      const gyrusFreq = 6.5;
      const fold = Math.sin(posX * gyrusFreq) * Math.cos(posY * gyrusFreq) * Math.sin(posZ * gyrusFreq) * 0.08;
      
      posX += fold * posX;
      posY += fold * posY;
      posZ += fold * posZ;
      
      // Internal neural core points (20% of points inside the cortex)
      const isInternal = Math.random() < 0.22;
      const scaleMultiplier = isInternal ? (0.35 + Math.random() * 0.45) : (0.92 + Math.random() * 0.16);

      const node = {
        // Base anatomical 3D coordinates (normalized)
        baseX: posX * scaleMultiplier,
        baseY: -posY * scaleMultiplier, // Invert Y for canvas orientation
        baseZ: posZ * scaleMultiplier,
        
        // Dynamic offset for mouse elasticity physics
        currentX: posX * scaleMultiplier,
        currentY: -posY * scaleMultiplier,
        currentZ: posZ * scaleMultiplier,
        
        vx: 0,
        vy: 0,
        vz: 0,
        
        // 2D Projected screen coordinates
        screenX: 0,
        screenY: 0,
        screenZ: 0,
        scale: 1,
        
        // Visual attributes
        radius: isInternal ? 1.5 : (2.0 + Math.random() * 1.2),
        hemisphere: hemisphere,
        isInternal: isInternal,
        activity: Math.random() * 0.3,
        baseColor: isInternal ? 'rgba(75, 85, 99, 0.7)' : 'rgba(242, 7, 160, 0.8)',
        activeColor: this.accentColors[Math.floor(Math.random() * this.accentColors.length)],
        flash: 0
      };

      this.nodes.push(node);
    }
  }

  buildSynapticConnections() {
    this.connections = [];
    const maxDist = 0.32; // Connection radius in normalized units

    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const nodeA = this.nodes[i];
        const nodeB = this.nodes[j];

        // Favor connections within the same hemisphere or central bridge (corpus callosum)
        const sameHemi = nodeA.hemisphere === nodeB.hemisphere;
        const isBridge = Math.abs(nodeA.baseX) < 0.28 && Math.abs(nodeB.baseX) < 0.28 && Math.abs(nodeA.baseY) < 0.3;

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

      // Normalized coordinates (-1 to 1) for orbit tilt
      this.mouse.normalizedX = (this.mouse.x / this.width) * 2 - 1;
      this.mouse.normalizedY = (this.mouse.y / this.height) * 2 - 1;

      this.targetRotY = this.mouse.normalizedX * 0.75;
      this.targetRotX = -this.mouse.normalizedY * 0.45;
    };

    parent.addEventListener('mousemove', (e) => {
      onMove(e.clientX, e.clientY);
    });

    parent.addEventListener('mouseleave', () => {
      this.mouse.isHovered = false;
      this.mouse.x = -9999;
      this.mouse.y = -9999;
    });

    parent.addEventListener('click', (e) => {
      // Trigger a synaptic wave of action potentials
      this.triggerSynapticBurst(20);
    });

    // Touch support for mobile devices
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
    // Generate periodic synaptic signal pulses travelling along connections
    setInterval(() => {
      if (this.connections.length === 0) return;
      
      const numPulses = this.mouse.isHovered ? 3 : 1;
      for (let k = 0; k < numPulses; k++) {
        if (this.pulses.length < 45) {
          const conn = this.connections[Math.floor(Math.random() * this.connections.length)];
          const forward = Math.random() > 0.5;
          this.pulses.push({
            conn: conn,
            progress: 0,
            speed: 0.02 + Math.random() * 0.03,
            color: this.accentColors[Math.floor(Math.random() * this.accentColors.length)],
            size: 2.4 + Math.random() * 1.8,
            forward: forward
          });
        }
      }
    }, 110);
  }

  triggerSynapticBurst(count = 18) {
    for (let k = 0; k < count; k++) {
      const conn = this.connections[Math.floor(Math.random() * this.connections.length)];
      if (!conn) continue;
      this.pulses.push({
        conn: conn,
        progress: 0,
        speed: 0.035 + Math.random() * 0.045,
        color: this.accentColors[Math.floor(Math.random() * this.accentColors.length)],
        size: 3.2 + Math.random() * 2.2,
        forward: Math.random() > 0.5
      });
      
      // Flash the connected nodes
      this.nodes[conn.from].flash = 1.0;
      this.nodes[conn.to].flash = 1.0;
    }
  }

  updatePhysics() {
    // Damped camera rotation towards target + continuous idle drift
    if (!this.mouse.isHovered) {
      this.targetRotY += this.autoRotateSpeed;
      this.targetRotX = Math.sin(Date.now() * 0.001) * 0.12;
    }

    this.rotX += (this.targetRotX - this.rotX) * 0.06;
    this.rotY += (this.targetRotY - this.rotY) * 0.06;

    const cosY = Math.cos(this.rotY);
    const sinY = Math.sin(this.rotY);
    const cosX = Math.cos(this.rotX);
    const sinX = Math.sin(this.rotX);

    const centerX = this.width * 0.5;
    const centerY = this.height * 0.44;
    const mouseRadius = 95;

    // Project each 3D point and apply mouse interaction forces
    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];

      // Spring-damper force returning node to base position
      const k = 0.12; // Spring stiffness
      const damping = 0.82; // Damping ratio

      const fx = (node.baseX - node.currentX) * k;
      const fy = (node.baseY - node.currentY) * k;
      const fz = (node.baseZ - node.currentZ) * k;

      node.vx = (node.vx + fx) * damping;
      node.vy = (node.vy + fy) * damping;
      node.vz = (node.vz + fz) * damping;

      node.currentX += node.vx;
      node.currentY += node.vy;
      node.currentZ += node.vz;

      // Decay flash
      if (node.flash > 0) {
        node.flash = Math.max(0, node.flash - 0.035);
      }

      // World coordinate scale
      const worldX = node.currentX * this.baseRadius;
      const worldY = node.currentY * this.baseRadius;
      const worldZ = node.currentZ * this.baseRadius;

      // 3D Matrix Rotation (Y then X)
      const x1 = worldX * cosY + worldZ * sinY;
      const z1 = -worldX * sinY + worldZ * cosY;

      const y2 = worldY * cosX - z1 * sinX;
      const z2 = worldY * sinX + z1 * cosX;

      // Perspective Projection
      const depth = this.focalLength + z2;
      const scale = depth > 0 ? this.focalLength / depth : 1;

      node.screenX = centerX + x1 * scale;
      node.screenY = centerY + y2 * scale;
      node.screenZ = z2;
      node.scale = scale;

      // Mouse Proximity Repulsion & Elastic Field
      if (this.mouse.isHovered) {
        const dx = node.screenX - this.mouse.x;
        const dy = node.screenY - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouseRadius && dist > 1) {
          const force = (1 - dist / mouseRadius) * 0.035;
          // Apply displacement in 3D
          node.vx += (dx / dist) * force;
          node.vy += (dy / dist) * force;
          node.flash = Math.min(1.0, node.flash + force * 2);
        }
      }
    }

    // Update Action Potential Pulses
    for (let p = this.pulses.length - 1; p >= 0; p--) {
      const pulse = this.pulses[p];
      pulse.progress += pulse.speed;

      if (pulse.progress >= 1.0) {
        // Pulse reached destination node
        const targetIndex = pulse.forward ? pulse.conn.to : pulse.conn.from;
        if (this.nodes[targetIndex]) {
          this.nodes[targetIndex].flash = 0.8;
        }
        this.pulses.splice(p, 1);
      }
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Draw Synaptic Connections (Lines in Blue-Violet / Magenta on Dark)
    for (let i = 0; i < this.connections.length; i++) {
      const conn = this.connections[i];
      const nodeA = this.nodes[conn.from];
      const nodeB = this.nodes[conn.to];

      // Depth modulation for alpha
      const avgZ = (nodeA.screenZ + nodeB.screenZ) * 0.5;
      const depthAlpha = Math.max(0.1, Math.min(0.65, (avgZ + this.baseRadius) / (this.baseRadius * 2)));
      const baseAlpha = conn.weight * depthAlpha * 0.7;

      const flashAlpha = Math.max(nodeA.flash, nodeB.flash) * 0.8;
      const finalAlpha = Math.min(0.95, baseAlpha + flashAlpha);

      this.ctx.beginPath();
      this.ctx.moveTo(nodeA.screenX, nodeA.screenY);
      this.ctx.lineTo(nodeB.screenX, nodeB.screenY);

      if (flashAlpha > 0.15) {
        this.ctx.strokeStyle = `rgba(242, 7, 160, ${finalAlpha})`;
        this.ctx.lineWidth = 1.4;
      } else {
        this.ctx.strokeStyle = `rgba(15, 92, 191, ${finalAlpha * 0.75})`;
        this.ctx.lineWidth = 0.8;
      }
      this.ctx.stroke();
    }

    // 2. Draw Travelling Signal Pulses (Glowing Action Potentials)
    for (let p = 0; p < this.pulses.length; p++) {
      const pulse = this.pulses[p];
      const nodeA = this.nodes[pulse.forward ? pulse.conn.from : pulse.conn.to];
      const nodeB = this.nodes[pulse.forward ? pulse.conn.to : pulse.conn.from];

      const px = nodeA.screenX + (nodeB.screenX - nodeA.screenX) * pulse.progress;
      const py = nodeA.screenY + (nodeB.screenY - nodeA.screenY) * pulse.progress;
      const pScale = (nodeA.scale + nodeB.scale) * 0.5;

      // Glow halo
      const glowGrad = this.ctx.createRadialGradient(px, py, 0, px, py, pulse.size * 3.5 * pScale);
      glowGrad.addColorStop(0, pulse.color);
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      this.ctx.fillStyle = glowGrad;
      this.ctx.beginPath();
      this.ctx.arc(px, py, pulse.size * 3.5 * pScale, 0, Math.PI * 2);
      this.ctx.fill();

      // Sharp pulse core
      this.ctx.fillStyle = '#ffffff';
      this.ctx.beginPath();
      this.ctx.arc(px, py, pulse.size * 0.9 * pScale, 0, Math.PI * 2);
      this.ctx.fill();
    }

    // 3. Draw Synaptic Nodes
    for (let i = 0; i < this.nodes.length; i++) {
      const node = this.nodes[i];
      const r = node.radius * node.scale;
      
      // Depth-based opacity
      const depthFactor = Math.max(0.25, Math.min(1.0, (node.screenZ + this.baseRadius * 1.2) / (this.baseRadius * 2.4)));

      if (node.flash > 0.05) {
        // Flashing Active Node
        const haloGrad = this.ctx.createRadialGradient(node.screenX, node.screenY, 0, node.screenX, node.screenY, r * 4.5);
        haloGrad.addColorStop(0, node.activeColor);
        haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        this.ctx.fillStyle = haloGrad;
        this.ctx.beginPath();
        this.ctx.arc(node.screenX, node.screenY, r * 4.5, 0, Math.PI * 2);
        this.ctx.fill();

        this.ctx.fillStyle = '#ffffff';
        this.ctx.beginPath();
        this.ctx.arc(node.screenX, node.screenY, r * 1.4, 0, Math.PI * 2);
        this.ctx.fill();
      } else {
        // Standard Neural Node on Dark Background
        this.ctx.fillStyle = node.isInternal 
          ? `rgba(75, 85, 99, ${depthFactor * 0.6})` 
          : `rgba(242, 7, 160, ${depthFactor * 0.85})`;

        this.ctx.beginPath();
        this.ctx.arc(node.screenX, node.screenY, Math.max(0.8, r), 0, Math.PI * 2);
        this.ctx.fill();

        // Subtle core highlight on prominent outer nodes
        if (!node.isInternal && node.screenZ > 0 && depthFactor > 0.65) {
          this.ctx.fillStyle = `rgba(255, 255, 255, ${depthFactor * 0.8})`;
          this.ctx.beginPath();
          this.ctx.arc(node.screenX - r * 0.3, node.screenY - r * 0.3, r * 0.45, 0, Math.PI * 2);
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
