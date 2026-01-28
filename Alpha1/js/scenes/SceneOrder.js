import { Scene } from '../engine/Scene.js';
import { Utils } from '../engine/Utils.js';
import { ParticleSystem } from '../engine/ParticleSystem.js';

export class SceneOrder extends Scene {
    constructor(core) {
        super(core);
        this.particles = new ParticleSystem(1000);
        this.time = 0;
        this.gridSize = 50;
    }

    enter() {
        super.enter();
        const overlay = document.getElementById('cinematic-overlay');
        overlay.innerText = "ALIGNMENT COMPLETE // HARMONY";
        overlay.style.opacity = 1;
        overlay.style.color = "#00f0ff";

        setTimeout(() => {
            overlay.style.opacity = 0;
        }, 2000);

        // Spawn particles in a grid
        const cols = Math.floor(this.core.renderer.width / this.gridSize);
        const rows = Math.floor(this.core.renderer.height / this.gridSize);
        const offsetX = (this.core.renderer.width - cols * this.gridSize) / 2;
        const offsetY = (this.core.renderer.height - rows * this.gridSize) / 2;

        for (let x = 0; x < cols; x++) {
            for (let y = 0; y < rows; y++) {
                this.particles.emit(
                    offsetX + x * this.gridSize,
                    offsetY + y * this.gridSize,
                    {
                        vx: 0,
                        vy: 0,
                        life: 999,
                        size: 2,
                        color: '#00f0ff'
                    }
                );
            }
        }
    }

    update(dt) {
        this.time += dt;

        // Wave effect through the grid
        for (let p of this.particles.pool) {
            if (p.active) {
                // Calculate original position (approximate since we aren't storing it, 
                // but for this effect we can just use current position or store it in a real ECS)
                // Let's just oscillate based on position
                const wave = Math.sin(p.x * 0.01 + this.time) * Math.cos(p.y * 0.01 + this.time);
                p.size = Utils.map(wave, -1, 1, 1, 5);

                // Color shift
                const r = Math.floor(Utils.map(Math.sin(this.time + p.x * 0.001), -1, 1, 0, 50));
                const g = Math.floor(Utils.map(Math.cos(this.time + p.y * 0.001), -1, 1, 200, 255));
                const b = 255;
                p.color = `rgb(${r}, ${g}, ${b})`;
            }
        }

        this.particles.update(dt);
    }

    render(ctx) {
        this.particles.render(ctx);

        // Draw connections
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.15)';
        ctx.lineWidth = 1;

        // Simple grid lines
        // We could iterate particles, but since we know it's a grid, let's just draw the grid lines 
        // that match the wave distortion if we were displacing them.
        // Since we aren't displacing x/y, just size, we can draw static grid or iterate.
        // Let's iterate to show the "organic" nature if we add noise later.

        // Actually, let's just draw lines between neighbors.
        // Optimization: Grid is sorted by spawn order roughly.
        // But for 1000 particles, O(N^2) is bad. 
        // Since it's SceneOrder, let's just draw the grid lines mathematically.

        // ... Or just let the particles be the focus.
    }
}
