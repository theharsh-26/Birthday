import { Renderer } from './Renderer.js';
import { SceneDirector } from './SceneDirector.js';
import { AudioReactor } from './AudioReactor.js';

export class Core {
    constructor() {
        this.renderer = new Renderer();
        this.sceneDirector = new SceneDirector(this);
        this.audio = new AudioReactor();

        this.lastTime = 0;
        this.accumulator = 0;
        this.step = 1 / 60; // Fixed time step for logic

        this.isRunning = false;

        this.loop = this.loop.bind(this);
    }

    init() {
        console.log("Ω-ENGINE :: INITIALIZING...");
        this.renderer.init();
        this.sceneDirector.init();

        window.addEventListener('resize', () => this.renderer.resize());

        this.start();
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now();
        requestAnimationFrame(this.loop);
    }

    stop() {
        this.isRunning = false;
    }

    loop(timestamp) {
        if (!this.isRunning) return;

        let deltaTime = (timestamp - this.lastTime) / 1000;
        this.lastTime = timestamp;

        // Cap deltaTime to prevent spiral of death on lag spikes
        if (deltaTime > 0.25) deltaTime = 0.25;

        this.accumulator += deltaTime;

        // Fixed time step update
        while (this.accumulator >= this.step) {
            this.update(this.step);
            this.accumulator -= this.step;
        }

        // Render with interpolation alpha (optional, for now just render)
        // alpha = this.accumulator / this.step;
        this.render();

        requestAnimationFrame(this.loop);
    }

    update(dt) {
        this.audio.update(dt);
        this.sceneDirector.update(dt);
    }

    render() {
        this.renderer.clear();
        this.sceneDirector.render(this.renderer.ctx);
    }
}
