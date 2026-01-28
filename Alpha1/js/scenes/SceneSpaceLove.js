import { Scene } from '../engine/Scene.js';
import { Utils } from '../engine/Utils.js';

// --- ASSETS ---

class FallingLeaf {
    constructor(x, y, color) {
        this.x = x; this.y = y;
        this.size = Math.random() * 8 + 4;
        this.speed = Math.random() * 0.5 + 0.2;
        this.swaySpeed = Math.random() * 0.02 + 0.01;
        this.swayRange = Math.random() * 50 + 20;
        this.swayOffset = Math.random() * Math.PI * 2;
        this.life = 1.0;
        this.decay = 0.002; 
        this.color = color;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.02;
    }
    update(dt, wind) {
        this.y += this.speed;
        this.x += Math.sin(this.y * 0.02 + this.swayOffset) * 0.5 + wind * 0.5;
        this.rotation += this.rotationSpeed;
        this.life -= this.decay;
    }
    draw(ctx) {
        if (this.life <= 0) return;
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10; ctx.shadowColor = this.color;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.beginPath();
        let s = this.size;
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-s / 2, -s / 2, -s, s / 3, 0, s);
        ctx.bezierCurveTo(s, s / 3, s / 2, -s / 2, 0, 0);
        ctx.fill();
        ctx.restore();
    }
}

class ShootingStar {
    constructor(w, h) {
        this.w = w; this.h = h;
        this.reset();
    }
    reset() {
        this.x = Math.random() * this.w + 200;
        this.y = Math.random() * -100;
        this.speed = (Math.random() * 15) + 10;
        this.len = (Math.random() * 80) + 50;
        this.size = (Math.random() * 2) + 0.1;
        this.angle = Math.PI / 4; 
        this.waitTime = new Date().getTime() + (Math.random() * 10000) + 2000; 
        this.active = false;
    }
    update() {
        if (this.active) {
            this.x -= this.speed;
            this.y += this.speed;
            if (this.x < -100 || this.y > this.h + 100) {
                this.active = false;
                this.reset();
            }
        } else {
            if (new Date().getTime() > this.waitTime) this.active = true;
        }
    }
    draw(ctx) {
        if (!this.active) return;
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        let grad = ctx.createLinearGradient(0, 0, this.len, 0);
        grad.addColorStop(0, "rgba(255, 255, 255, 1)");
        grad.addColorStop(1, "rgba(255, 255, 255, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(this.len, -this.size);
        ctx.lineTo(this.len, this.size);
        ctx.fill();
        ctx.shadowBlur = 20; ctx.shadowColor = "#fff";
        ctx.beginPath(); ctx.arc(0, 0, this.size * 2, 0, Math.PI*2);
        ctx.fillStyle = "#fff"; ctx.fill();
        ctx.restore();
    }
}

class Branch {
    constructor(parent, x, y, len, angle, width, depth) {
        this.parent = parent; this.x = x; this.y = y;
        this.len = len; this.baseAngle = angle; this.angle = angle;
        this.width = width; this.depth = depth;
        this.endX = x + Math.cos(angle) * len;
        this.endY = y + Math.sin(angle) * len;
        this.children = [];
        this.swayOffset = Math.random() * 100;
        this.relativeAngle = this.baseAngle - (this.parent ? this.parent.baseAngle : -Math.PI / 2);
    }

    updateHierarchical(time, wind, audioBass) {
        const sway = 0.02 * (15 - this.depth) * Math.sin(time * 1.5 + this.swayOffset) + wind * 0.05;
        const kick = audioBass * 0.05 * (Math.random() > 0.5 ? 1 : -1);
        const parentAngle = this.parent ? this.parent.angle : -Math.PI / 2;
        this.angle = parentAngle + this.relativeAngle + sway + kick;
        this.endX = this.x + Math.cos(this.angle) * this.len;
        this.endY = this.y + Math.sin(this.angle) * this.len;

        for (let child of this.children) {
            child.x = this.endX; child.y = this.endY;
            child.updateHierarchical(time, wind, audioBass);
        }
    }

    draw(ctx, audioBass) {
        const currentWidth = this.width * (1 + audioBass * 0.1);
        const endWidth = currentWidth * 0.7; 

        // 1. Coordinates for Bezier Curve
        const startAngle = this.parent ? this.parent.angle : -Math.PI/2;
        const endAngle = this.angle;

        const dx1 = Math.cos(startAngle + Math.PI/2) * (currentWidth/2);
        const dy1 = Math.sin(startAngle + Math.PI/2) * (currentWidth/2);
        const p1x = this.x - dx1; const p1y = this.y - dy1;
        const p4x = this.x + dx1; const p4y = this.y + dy1;

        const dx2 = Math.cos(endAngle + Math.PI/2) * (endWidth/2);
        const dy2 = Math.sin(endAngle + Math.PI/2) * (endWidth/2);
        const p2x = this.endX - dx2; const p2y = this.endY - dy2;
        const p3x = this.endX + dx2; const p3y = this.endY + dy2;

        const cpLen = this.len * 0.5;
        const cpx = this.x + Math.cos(startAngle) * cpLen;
        const cpy = this.y + Math.sin(startAngle) * cpLen;

        const gradient = ctx.createLinearGradient(p1x, p1y, p4x, p4y);
        gradient.addColorStop(0, "#1a0d05");    
        gradient.addColorStop(0.3, "#5e3a2a");  
        gradient.addColorStop(0.5, "#8f5e45");  
        gradient.addColorStop(1, "#1a0d05");    

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(p1x, p1y);
        ctx.quadraticCurveTo(cpx - dx1, cpy - dy1, p2x, p2y); 
        ctx.lineTo(p3x, p3y);
        ctx.quadraticCurveTo(cpx + dx1, cpy + dy1, p4x, p4y); 
        ctx.closePath();
        ctx.fill();

        ctx.beginPath(); ctx.arc(this.x, this.y, currentWidth/2, 0, Math.PI * 2); ctx.fill();

        // Lush Foliage
        if (this.depth < 3) {
             ctx.save();
             ctx.fillStyle = "#ff0055"; 
             ctx.shadowBlur = 10; ctx.shadowColor = "#ff0055";
             for(let i=0; i<3; i++) {
                 let fx = this.endX + (Math.random()-0.5) * 10;
                 let fy = this.endY + (Math.random()-0.5) * 10;
                 ctx.globalAlpha = 0.7;
                 ctx.beginPath();
                 ctx.arc(fx, fy, Math.random() * 3 + 2, 0, Math.PI*2);
                 ctx.fill();
             }
             ctx.restore();
        }

        for (let child of this.children) {
            child.draw(ctx, audioBass);
        }
    }
}

// --- MAIN SCENE ---
export class SceneSpaceLove extends Scene {
    constructor(core) {
        super(core);
        this.stars = [];
        this.shootingStars = [];
        this.leaves = []; 
        this.dust = [];
        this.rootBranch = null;
        this.time = 0;
        this.mouse = { x: 0, y: 0 };
        this.smoothMouseX = 0;

        // *** UPDATED MESSAGE ORDER: Happy Birthday AT LAST ***
        this.CONFIG = {
            startDate: "2024-01-01", 
            messages: [
                "Look up... ✨",
                "Beyond the stars,",
                "You are the Star...",
                "And Light of My Life.",
                "My Universe.",
                "Forever & Always.",
                "Happy Birthday My Love ❤️"  // <--- THE GRAND FINALE
            ],
            colors: { leaf: "#ff0055" }
        };
        this.handleMouseMove = this.handleMouseMove.bind(this);
    }

    enter() {
        super.enter();
        window.addEventListener('mousemove', this.handleMouseMove);
        const w = this.core.renderer.width;
        const h = this.core.renderer.height;
        
        for (let i = 0; i < 200; i++) {
            this.stars.push({
                x: Math.random() * w, y: Math.random() * h,
                size: Math.random() * 2, blink: Math.random()
            });
        }
        for (let i = 0; i < 2; i++) this.shootingStars.push(new ShootingStar(w, h));
        this.createTree(w * 0.75, h);
        this.playText();
        this.startTimer();
    }

    exit() {
        window.removeEventListener('mousemove', this.handleMouseMove);
    }

    handleMouseMove(e) {
        const w = this.core.renderer.width;
        const h = this.core.renderer.height;
        this.mouse.x = (e.clientX / w) * 2 - 1;
        this.mouse.y = (e.clientY / h) * 2 - 1;

        this.dust.push({
            x: e.clientX, y: e.clientY,
            vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2,
            life: 1.0, color: '#fff'
        });
    }

    createTree(x, y) {
        this.rootBranch = new Branch(null, x, y, 160, -Math.PI / 2, 26, 11);
        this.growBranchRecursive(this.rootBranch, 11);
    }

    growBranchRecursive(parentBranch, depth) {
        if (depth === 0) {
            parentBranch.isTip = true;
            return;
        }
        const len = parentBranch.len * 0.75;
        const width = parentBranch.width * 0.7;
        const angle1 = parentBranch.angle - 0.4 - (Math.random()*0.1);
        const angle2 = parentBranch.angle + 0.4 + (Math.random()*0.1);

        const child1 = new Branch(parentBranch, parentBranch.endX, parentBranch.endY, len, angle1, width, depth - 1);
        const child2 = new Branch(parentBranch, parentBranch.endX, parentBranch.endY, len, angle2, width, depth - 1);

        parentBranch.children.push(child1, child2);
        this.growBranchRecursive(child1, depth - 1);
        this.growBranchRecursive(child2, depth - 1);
    }

    playText() {
        let container = document.getElementById("text-container");
        if (!container) return;
        container.innerHTML = ''; 
        let delay = 1000;
        this.CONFIG.messages.forEach(msg => {
            setTimeout(() => {
                let div = document.createElement("div");
                div.className = "text-line";
                div.innerHTML = msg;
                container.appendChild(div);
                setTimeout(() => div.classList.add("show"), 10);
            }, delay);
            delay += 4000;
        });
    }

    startTimer() {
        setInterval(() => {
            let diff = new Date() - new Date(this.CONFIG.startDate);
            let d = Math.floor(diff / (1000 * 60 * 60 * 24));
            let h = Math.floor((diff / (1000 * 60 * 60)) % 24);
            let m = Math.floor((diff / 60000) % 60);
            let s = Math.floor((diff / 1000) % 60);
            const timer = document.getElementById("timer");
            if (timer) timer.innerHTML = `<span>${d} Days : ${h} Hours : ${m} Mins : ${s} Secs</span>`;
        }, 1000);
    }

    update(dt) {
        this.time += dt;
        const audioBass = this.core.audio ? this.core.audio.bass : 0;
        this.smoothMouseX += (this.mouse.x - this.smoothMouseX) * 0.05;
        const wind = this.smoothMouseX * 0.6 + Math.sin(this.time * 0.8) * 0.15;

        this.shootingStars.forEach(s => s.update());
        for (let i = this.dust.length - 1; i >= 0; i--) {
            let p = this.dust[i];
            p.x += p.vx; p.y += p.vy; p.life -= dt;
            if (p.life <= 0) this.dust.splice(i, 1);
        }

        if (this.rootBranch) this.rootBranch.updateHierarchical(this.time, wind, audioBass);
        
        if (Math.random() < 0.2 + audioBass) this.emitLeafFromTree(this.rootBranch);

        for (let i = this.leaves.length - 1; i >= 0; i--) {
            this.leaves[i].update(dt, wind);
            if (this.leaves[i].life <= 0) this.leaves.splice(i, 1);
        }
    }

    emitLeafFromTree(branch) {
        if (!branch) return;
        if (branch.depth < 3 && Math.random() < 0.01) {
            this.leaves.push(new FallingLeaf(branch.endX, branch.endY, this.CONFIG.colors.leaf));
        }
        for (let child of branch.children) this.emitLeafFromTree(child);
    }

    render(ctx) {
        const w = this.core.renderer.width;
        const h = this.core.renderer.height;

        let gradient = ctx.createLinearGradient(0, 0, 0, h);
        let hue1 = 260 + Math.sin(this.time * 0.1) * 20; 
        let hue2 = 320 + Math.cos(this.time * 0.15) * 20; 
        gradient.addColorStop(0, `hsla(${hue1}, 60%, 5%, 1)`);
        gradient.addColorStop(1, `hsla(${hue2}, 60%, 15%, 1)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        const audioBass = this.core.audio ? this.core.audio.bass : 0;

        ctx.save();
        ctx.shadowBlur = 80; ctx.shadowColor = "rgba(255, 240, 220, 0.6)";
        ctx.fillStyle = "#fffce6";
        ctx.beginPath(); ctx.arc(w * 0.2, h * 0.25, 60, 0, Math.PI * 2); ctx.fill();
        ctx.restore();

        ctx.fillStyle = "#fff";
        this.stars.forEach(s => {
            ctx.globalAlpha = 0.5 + Math.sin(this.time * 5 + s.blink * 10) * 0.5;
            ctx.beginPath(); ctx.arc(s.x, s.y, s.size, 0, Math.PI*2); ctx.fill();
        });
        ctx.globalAlpha = 1.0;

        this.shootingStars.forEach(s => s.draw(ctx));
        if (this.rootBranch) this.rootBranch.draw(ctx, audioBass);

        ctx.globalCompositeOperation = 'lighter'; 
        this.leaves.forEach(l => l.draw(ctx));
        for (let p of this.dust) {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.shadowBlur = 5; ctx.shadowColor = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1.0;
        ctx.globalCompositeOperation = 'source-over';
    }
}
