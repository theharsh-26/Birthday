import { Scene } from '../engine/Scene.js';
import { ParticleSystem } from '../engine/ParticleSystem.js';
import { Utils } from '../engine/Utils.js';

export class SceneVoid extends Scene {
    constructor(core) {
        super(core);
        this.particles = new ParticleSystem(100);
        this.time = 0;
        this.pulse = 0;
    }

    enter() {
        super.enter();
        const overlay = document.getElementById('cinematic-overlay');
        overlay.innerText = "SYSTEM INITIALIZED";
        overlay.style.opacity = 1;

        setTimeout(() => {
            overlay.style.opacity = 0;
        }, 3000);
    }

    update(dt) {
        this.time += dt;

        // Audio reactive pulse
        // Fallback to sine wave if audio isn't ready or silent
        const audioBass = this.core.audio ? this.core.audio.bass : 0;
        if (audioBass > 0.01) {
            this.pulse = audioBass;
        } else {
            this.pulse = Math.sin(this.time * 2) * 0.5 + 0.5;
        }

        // Occasional particle emission from center
        if (Math.random() < 0.05) {
            const center = this.core.renderer.center;
            this.particles.emit(center.x, center.y, {
                vx: Utils.randomRange(-20, 20),
                vy: Utils.randomRange(-20, 20),
                life: 2,
                size: 1,
                color: '#00f0ff'
            });
        }

        this.particles.update(dt);
    }

    render(ctx) {
        const center = this.core.renderer.center;

        // Draw pulsing singularity
        const size = 2 + this.pulse * 4;
        ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + this.pulse * 0.5})`;
        ctx.shadowBlur = 20 * this.pulse;
        ctx.shadowColor = '#00f0ff';

        ctx.beginPath();
        ctx.arc(center.x, center.y, size, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0; // Reset

        this.particles.render(ctx);
    }
}
