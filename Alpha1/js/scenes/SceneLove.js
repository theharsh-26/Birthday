import { Scene } from '../engine/Scene.js';
import { Utils } from '../engine/Utils.js';
import { ParticleSystem } from '../engine/ParticleSystem.js';

export class SceneLove extends Scene {
    constructor(core) {
        super(core);
        this.particles = new ParticleSystem(3000);
        this.phase = 0;
        this.messages = [
            "INITIALIZING AETHER...",
            "GATHERING STARLIGHT...",
            "IGNITING THE UNIVERSE...",
            "FOUND YOU. ❤️",
            "PREPARING SURPRISE...",
            "WELCOME TO INFINITY"
        ];
        this.msgIndex = 0;
    }

    enter() {
        super.enter();
        this.core.renderer.clear();
        this.runSequence();
    }

    async runSequence() {
        // Phase 1: Explosion
        this.phase = 0;
        this.showText(this.messages[0]);
        const center = this.core.renderer.center;

        for (let i = 0; i < 800; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Utils.randomRange(50, 600);
            this.particles.emit(center.x, center.y, {
                vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                life: Utils.randomRange(2, 4), size: Utils.randomRange(1, 4),
                color: Math.random() > 0.5 ? '#00f0ff' : '#ffffff'
            });
        }
        await this.wait(3000);

        // Phase 2: Galaxy Swirl
        this.phase = 1;
        this.showText(this.messages[1]);
        for (let i = 0; i < 1000; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = Utils.randomRange(50, 500);
            this.particles.emit(center.x + Math.cos(angle) * dist, center.y + Math.sin(angle) * dist, {
                vx: 0, vy: 0, life: 5, size: Utils.randomRange(1, 3),
                color: '#ff0055'
            });
        }
        await this.wait(4000);

        // Phase 3: Text Loop
        this.msgIndex = 2;
        const interval = setInterval(() => {
            if (this.msgIndex >= this.messages.length) {
                clearInterval(interval);
                this.core.sceneDirector.loadScene('spaceLove');
                return;
            }
            this.showText(this.messages[this.msgIndex]);
            this.msgIndex++;
        }, 3000);
    }

    showText(txt) {
        const overlay = document.getElementById('overlay');
        const title = overlay.querySelector('.project-title');
        const sub = overlay.querySelector('.subtitle');
        const btn = overlay.querySelector('.star-btn');
        if (title) title.style.display = 'none';
        if (sub) sub.style.display = 'none';
        if (btn) btn.style.display = 'none';

        let msgEl = overlay.querySelector('.intro-msg');
        if (!msgEl) {
            msgEl = document.createElement('h1');
            msgEl.className = 'intro-msg';
            msgEl.style.fontFamily = "'Cinzel', serif";
            msgEl.style.color = "#fff";
            msgEl.style.textShadow = "0 0 30px #00f0ff, 0 0 60px #ff0055";
            msgEl.style.fontSize = "3rem";
            msgEl.style.textAlign = "center";
            overlay.appendChild(msgEl);
        }
        msgEl.innerText = txt;
        overlay.style.opacity = 1;
        overlay.style.display = 'flex';

        setTimeout(() => {
            overlay.style.opacity = 0;
        }, 2500);
    }

    wait(ms) { return new Promise(r => setTimeout(r, ms)); }

    update(dt) {
        this.time += dt;
        if (this.phase === 1) {
            const center = this.core.renderer.center;
            for (let p of this.particles.pool) {
                if (p.active && p.color === '#ff0055') {
                    const dx = p.x - center.x;
                    const dy = p.y - center.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const angle = Math.atan2(dy, dx) + dt * (200 / (dist + 10));
                    p.x = center.x + Math.cos(angle) * dist;
                    p.y = center.y + Math.sin(angle) * dist;
                }
            }
        }
        this.particles.update(dt);
    }

    render(ctx) {
        ctx.globalCompositeOperation = 'lighter';
        this.particles.render(ctx);
        ctx.globalCompositeOperation = 'source-over';
    }
}
