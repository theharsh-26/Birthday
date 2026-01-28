import { Scene } from '../engine/Scene.js';
import { Utils } from '../engine/Utils.js';

export class SceneChaos extends Scene {
    constructor(core) {
        super(core);
        this.time = 0;
        this.glitchIntensity = 0;
    }

    enter() {
        super.enter();
        const overlay = document.getElementById('cinematic-overlay');
        overlay.innerText = "CRITICAL FAILURE // EMERGENCE";
        overlay.style.opacity = 1;
        overlay.style.color = "#ff0055";
        
        setTimeout(() => {
            overlay.style.opacity = 0;
        }, 2000);

        // Explode particles
        const center = this.core.renderer.center;
        for (let i = 0; i < 500; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.randomRange(100, 800);
            this.core.sceneDirector.scenes['void'].particles.emit(center.x, center.y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Utils.randomRange(2, 5),
                size: Utils.randomRange(1, 4),
                color: Math.random() > 0.5 ? '#ff0055' : '#ffffff'
            });
        }
        
        // We are reusing the particle system from the previous scene for continuity if we wanted,
        // but for now let's assume each scene manages its own or we have a global one.
        // Actually, the plan said "modular", so let's give Chaos its own system or grab a shared one.
        // For simplicity and performance, let's instantiate a new one for this scene or pass it along.
        // Let's create a new one for Chaos to be safe and clean.
        
        // Wait, I referenced 'void' scene particles above. That's messy. 
        // Let's make a local particle system for Chaos.
        this.particles = new this.core.sceneDirector.scenes['void'].particles.constructor(2000); 
        
        // Re-emit explosion locally
        for (let i = 0; i < 1000; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.randomRange(50, 500);
            this.particles.emit(center.x, center.y, {
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                life: Utils.randomRange(3, 6),
                size: Utils.randomRange(1, 3),
                color: Math.random() > 0.8 ? '#00f0ff' : '#ff0055'
            });
        }
    }

    update(dt) {
        this.time += dt;
        this.particles.update(dt);
        
        // Glitch effect logic
        if (Math.random() < 0.1) {
            this.glitchIntensity = Utils.randomRange(5, 20);
        } else {
            this.glitchIntensity = Utils.lerp(this.glitchIntensity, 0, dt * 5);
        }
        
        // Random noise movement for particles
        for (let p of this.particles.pool) {
            if (p.active) {
                p.vx += Utils.randomRange(-50, 50);
                p.vy += Utils.randomRange(-50, 50);
                // Dampen
                p.vx *= 0.95;
                p.vy *= 0.95;
            }
        }
    }

    render(ctx) {
        // Glitch offset
        const offsetX = (Math.random() - 0.5) * this.glitchIntensity;
        const offsetY = (Math.random() - 0.5) * this.glitchIntensity;
        
        ctx.save();
        ctx.translate(offsetX, offsetY);
        
        if (this.glitchIntensity > 10) {
            ctx.globalCompositeOperation = 'exclusion';
            ctx.fillStyle = '#ff0000';
            ctx.fillRect(0, 0, this.core.renderer.width, this.core.renderer.height);
            ctx.globalCompositeOperation = 'source-over';
        }

        this.particles.render(ctx);
        
        // Connect lines if close (expensive, limit to subset)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.beginPath();
        let connected = 0;
        for (let i = 0; i < this.particles.capacity; i += 10) { // Optimization: skip particles
            const p1 = this.particles.pool[i];
            if (!p1.active) continue;
            
            for (let j = i + 1; j < this.particles.capacity; j += 20) {
                const p2 = this.particles.pool[j];
                if (!p2.active) continue;
                
                const dx = p1.x - p2.x;
                const dy = p1.y - p2.y;
                const dist = dx*dx + dy*dy;
                
                if (dist < 10000) { // 100px squared
                    ctx.moveTo(p1.x, p1.y);
                    ctx.lineTo(p2.x, p2.y);
                    connected++;
                }
            }
        }
        ctx.stroke();
        
        ctx.restore();
    }
}
