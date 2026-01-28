import { Scene } from '../engine/Scene.js';
import { Utils } from '../engine/Utils.js';

class Particle3D {
    constructor(x, y, type, width, height) {
        this.x = x;
        this.y = y;
        this.type = type; // 'static' (tree) or 'falling'
        
        // Z-index simulation (0 = far, 1 = close)
        this.z = Math.random(); 
        this.size = (Math.random() * 5 + 5) * (0.5 + this.z * 0.5); // Closer = bigger
        
        this.velY = (Math.random() * 1 + 0.5) * (1 + this.z); // Closer = faster
        this.velX = (Math.random() * 2 - 1) * 0.5;
        
        this.opacity = 0;
        this.angle = Math.random() * Math.PI * 2;
        this.spin = (Math.random() * 0.1 - 0.05) * (1 + this.z);
        
        this.width = width;
        this.height = height;
    }

    draw(ctx, parallaxX, parallaxY) {
        // Parallax Calculation
        const moveX = parallaxX * 30 * this.z; 
        const moveY = parallaxY * 30 * this.z;

        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.translate(this.x + moveX, this.y + moveY);
        ctx.rotate(this.angle);

        // Depth of Field Blur (Simulated via filter string if context allows, or just ignore for perf)
        // ctx.filter is expensive, let's skip for 60fps or use sparingly
        // if (this.z < 0.3) ctx.filter = 'blur(2px)'; 

        ctx.fillStyle = "#ff758c"; // Heart color
        
        // Draw Heart
        ctx.beginPath();
        const s = this.size;
        ctx.moveTo(0, -s/2);
        ctx.bezierCurveTo(s/2, -s, s, -s/3, 0, s);
        ctx.bezierCurveTo(-s, -s/3, -s/2, -s, 0, -s/2);
        ctx.fill();

        ctx.restore();
    }

    update() {
        // Fade in
        if (this.opacity < 1) this.opacity += 0.01;

        if (this.type === 'falling') {
            this.y += this.velY;
            this.x += Math.sin(this.y * 0.01 + this.z * 10) * 0.5; // Sway
            this.angle += this.spin;

            // Loop
            if (this.y > this.height + 20) {
                this.y = -50;
                this.x = Math.random() * this.width;
            }
        }
    }
}

export class SceneStory extends Scene {
    constructor(core) {
        super(core);
        this.particles = [];
        this.treeBranches = [];
        this.mouse = { x: 0, y: 0 };
        this.targetMouse = { x: 0, y: 0 };
        
        this.CONFIG = {
            startDate: "2022-01-01", 
            messages: [
                "Hey...",
                "Do you remember when we started?",
                "Since then...",
                "My world has been brighter.",
                "You are my favorite notification.",
                "My happiest thought.",
                "Happy Birthday, Love ❤️"
            ],
            colors: {
                tree: "#4a3b32",
                leaf: "#ffb7b2",
                heart: "#ff758c"
            }
        };
        
        this.handleMouseMove = this.handleMouseMove.bind(this);
    }

    enter() {
        super.enter();
        this.core.renderer.clear();
        
        window.addEventListener('mousemove', this.handleMouseMove);
        
        // Start Logic
        this.startTimer();
        this.runCinematic();
        
        // Grow Tree
        setTimeout(() => {
            const w = this.core.renderer.width;
            const h = this.core.renderer.height;
            this.growBranch(w / 2, h, 140, -Math.PI / 2, 14);
        }, 1000);
    }
    
    exit() {
        window.removeEventListener('mousemove', this.handleMouseMove);
    }

    handleMouseMove(e) {
        const w = this.core.renderer.width;
        const h = this.core.renderer.height;
        this.targetMouse.x = (e.clientX / w) * 2 - 1;
        this.targetMouse.y = (e.clientY / h) * 2 - 1;
    }

    growBranch(x, y, len, angle, depth) {
        if (depth === 0) {
            // Bloom at tip
            this.particles.push(new Particle3D(x, y, 'falling', this.core.renderer.width, this.core.renderer.height)); 
            return;
        }

        const endX = x + Math.cos(angle) * len;
        const endY = y + Math.sin(angle) * len;

        this.treeBranches.push({ 
            x, y, endX, endY, 
            width: depth * 1.5, 
            alpha: 0 
        });

        setTimeout(() => {
            this.growBranch(endX, endY, len * 0.75, angle - 0.4, depth - 1);
            this.growBranch(endX, endY, len * 0.75, angle + 0.4, depth - 1);
        }, 100);
    }

    async runCinematic() {
        const display = document.getElementById('text-display');
        
        for (let msg of this.CONFIG.messages) {
            display.innerHTML = msg;
            display.classList.add('active');
            
            await this.wait(3000);
            
            display.classList.remove('active');
            
            await this.wait(1500);
        }

        // End Sequence: Show Timer
        document.getElementById('timer-container').style.opacity = 1;
        
        // Spawn LOTS of hearts
        const w = this.core.renderer.width;
        const h = this.core.renderer.height;
        for(let i=0; i<50; i++) {
            setTimeout(() => {
                this.particles.push(new Particle3D(Math.random()*w, -20, 'falling', w, h));
            }, i * 100);
        }
    }
    
    wait(ms) {
        return new Promise(r => setTimeout(r, ms));
    }

    startTimer() {
        setInterval(() => {
            const diff = new Date() - new Date(this.CONFIG.startDate);
            const d = Math.floor(diff / (1000*60*60*24));
            const h = Math.floor((diff / (1000*60*60)) % 24);
            const m = Math.floor((diff / (1000*60)) % 60);
            const s = Math.floor((diff / 1000) % 60);
            const timerEl = document.getElementById('timer');
            if (timerEl) timerEl.innerText = `${d}d ${h}h ${m}m ${s}s`;
        }, 1000);
    }

    update(dt) {
        // Smooth Mouse
        this.mouse.x += (this.targetMouse.x - this.mouse.x) * 0.05;
        this.mouse.y += (this.targetMouse.y - this.mouse.y) * 0.05;
        
        // Update Particles
        for (let p of this.particles) {
            p.update();
        }
        
        // Animate branches
        for (let b of this.treeBranches) {
            if (b.alpha < 1) b.alpha += 0.02;
        }
    }

    render(ctx) {
        const w = this.core.renderer.width;
        const h = this.core.renderer.height;
        
        // Clear is handled by core or we do it here
        ctx.clearRect(0, 0, w, h);

        // 1. Draw Tree (Background Layer)
        const treeParallaxX = this.mouse.x * 10; 
        const treeParallaxY = this.mouse.y * 10;
        
        ctx.save();
        ctx.translate(treeParallaxX, treeParallaxY);
        ctx.strokeStyle = this.CONFIG.colors.tree;
        ctx.lineCap = "round";
        
        for (let b of this.treeBranches) {
            ctx.globalAlpha = b.alpha;
            ctx.lineWidth = b.width;
            ctx.beginPath();
            ctx.moveTo(b.x, b.y);
            ctx.lineTo(b.endX, b.endY);
            ctx.stroke();
        }
        ctx.restore();

        // 2. Draw Particles
        for (let p of this.particles) {
            p.draw(ctx, this.mouse.x, this.mouse.y);
        }
    }
}
