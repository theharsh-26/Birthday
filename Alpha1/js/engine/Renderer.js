export class Renderer {
    constructor() {
        this.canvas = document.getElementById('gl');
        this.ctx = this.canvas.getContext('2d', { alpha: false }); // Optimize: No transparency on backbuffer
        this.width = 0;
        this.height = 0;
        this.dpr = window.devicePixelRatio || 1;
    }

    init() {
        this.resize();
    }

    resize() {
        this.width = window.innerWidth;
        this.height = window.innerHeight;

        this.canvas.width = this.width * this.dpr;
        this.canvas.height = this.height * this.dpr;

        this.canvas.style.width = `${this.width}px`;
        this.canvas.style.height = `${this.height}px`;

        this.ctx.scale(this.dpr, this.dpr);

        console.log(`RENDERER :: RESIZED TO ${this.width}x${this.height} (DPR: ${this.dpr})`);
    }

    clear() {
        // Use a slight fade effect for trails if desired, but for now strict clear
        // this.ctx.fillStyle = 'rgba(5, 5, 5, 0.3)';
        // this.ctx.fillRect(0, 0, this.width, this.height);

        this.ctx.fillStyle = '#050505';
        this.ctx.fillRect(0, 0, this.width, this.height);
    }

    // Helper to get center
    get center() {
        return { x: this.width / 2, y: this.height / 2 };
    }
}
