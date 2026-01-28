export class AudioReactor {
    constructor() {
        this.ctx = null;
        this.analyser = null;
        this.source = null;
        this.data = new Uint8Array(128);
        this.isReady = false;
    }

    init(audioElement) {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.analyser = this.ctx.createAnalyser();
            this.analyser.fftSize = 256; // Results in 128 bins
            
            this.source = this.ctx.createMediaElementSource(audioElement);
            this.source.connect(this.analyser);
            this.analyser.connect(this.ctx.destination);
            
            this.isReady = true;
            console.log("AUDIO REACTOR :: CONNECTED");
        } catch (e) {
            console.error("AUDIO REACTOR :: FAILED", e);
        }
    }

    update(dt) {
        if (!this.isReady) return;
        this.analyser.getByteFrequencyData(this.data);
    }

    get bass() {
        return this.getAverage(0, 10) / 255;
    }

    get mid() {
        return this.getAverage(11, 60) / 255;
    }

    get treble() {
        return this.getAverage(61, 127) / 255;
    }

    getAverage(start, end) {
        if (!this.isReady) return 0;
        let sum = 0;
        for (let i = start; i <= end; i++) {
            sum += this.data[i];
        }
        return sum / (end - start + 1);
    }
    
    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }
}
