export class SceneDirector {
    constructor(core) {
        this.core = core;
        this.scenes = {};
        this.currentScene = null;
        this.nextScene = null;
        this.transitionTime = 0;
    }

    init() {
        // We will register scenes here later
        console.log("SCENE DIRECTOR :: READY");
    }

    registerScene(name, sceneClass) {
        this.scenes[name] = new sceneClass(this.core);
    }

    loadScene(name) {
        if (this.scenes[name]) {
            if (this.currentScene) this.currentScene.exit();
            this.currentScene = this.scenes[name];
            this.currentScene.enter();
            console.log(`SCENE DIRECTOR :: LOADED [${name}]`);
        } else {
            console.error(`SCENE DIRECTOR :: SCENE [${name}] NOT FOUND`);
        }
    }

    update(dt) {
        if (this.currentScene) {
            this.currentScene.update(dt);
        }
    }

    render(ctx) {
        if (this.currentScene) {
            this.currentScene.render(ctx);
        }
    }
}
