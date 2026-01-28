export class Scene {
    constructor(core) {
        this.core = core;
    }

    enter() {
        console.log(`SCENE [${this.constructor.name}] :: ENTER`);
    }

    exit() {
        console.log(`SCENE [${this.constructor.name}] :: EXIT`);
    }

    update(dt) {
        // Override me
    }

    render(ctx) {
        // Override me
    }
}
