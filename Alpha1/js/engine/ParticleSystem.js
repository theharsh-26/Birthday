import { Utils } from './Utils.js';

class Particle {
    constructor() {
        this.active = false;
        this.x = 0;
        this.y = 0;
        this.vx = 0;
        this.vy = 0;
        this.life = 0;
        this.maxLife = 0;
        this.size = 0;
        this.color = '#fff';
        this.shape = 'circle';
    }

    spawn(x, y, vx, vy, life, size, color, shape = 'circle') {
        this.active = true;
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.life = life;
        this.maxLife = life;
        this.size = size;
        this.color = color;
        this.shape = shape;
    }

    update(dt) {
        if (!this.active) return;

        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.life -= dt;

        if (this.life <= 0) {
            this.active = false;
        }
    }

    render(ctx) {
        if (!this.active) return;

        ctx.globalAlpha = this.life / this.maxLife;
        ctx.fillStyle = this.color;
        ctx.beginPath();

        if (this.shape === 'heart') {
            const s = this.size;
            ctx.save();
            ctx.translate(this.x, this.y);
            // Heart shape
            ctx.moveTo(0, 0);
            ctx.bezierCurveTo(-s / 2, -s / 2, -s, s / 3, 0, s);
            ctx.bezierCurveTo(s, s / 3, s / 2, -s / 2, 0, 0);
            ctx.fill();
            ctx.restore();
        } else {
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 1.0;
    }
}

export class ParticleSystem {
    constructor(capacity = 1000) {
        this.capacity = capacity;
        this.pool = [];
        this.activeCount = 0;

        // Pre-allocate
        for (let i = 0; i < capacity; i++) {
            this.pool.push(new Particle());
        }
    }

    emit(x, y, options = {}) {
        const particle = this.pool.find(p => !p.active);
        if (!particle) return;

        const vx = options.vx || Utils.randomRange(-50, 50);
        const vy = options.vy || Utils.randomRange(-50, 50);
        const life = options.life || 1.0;
        const size = options.size || 2;
        const color = options.color || '#fff';
        const shape = options.shape || 'circle';

        particle.spawn(x, y, vx, vy, life, size, color, shape);
    }

    update(dt) {
        this.activeCount = 0;
        for (let i = 0; i < this.capacity; i++) {
            const p = this.pool[i];
            if (p.active) {
                p.update(dt);
                this.activeCount++;
            }
        }
    }

    render(ctx) {
        for (let i = 0; i < this.capacity; i++) {
            const p = this.pool[i];
            if (p.active) {
                p.render(ctx);
            }
        }
    }
}
