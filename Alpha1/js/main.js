import { Core } from './engine/Core.js';
import { SceneSpaceLove } from './scenes/SceneSpaceLove.js';
import { SceneLove } from './scenes/SceneLove.js'; // Import the Intro

window.onerror = function(msg, url, line, col, error) {
    console.error(msg, url, line, col, error);
    return false;
};

window.onload = () => {
    const engine = new Core();
    engine.init();
    
    // Register Scenes
    engine.sceneDirector.registerScene('intro', SceneLove);
    engine.sceneDirector.registerScene('spaceLove', SceneSpaceLove);
    
    // Create Audio Element
    const audio = new Audio('aud.mp3');
    audio.loop = true;
    
    // Start Handler
    const startBtn = document.getElementById('startBtn');
    
    startBtn.addEventListener('click', () => {
        const overlay = document.getElementById('overlay');
        
        // Fade out overlay
        overlay.style.opacity = 0;
        setTimeout(() => {
             // We don't remove() it if we use it for text display in SceneLove
             // Just keeping opacity 0 is safer, or hide display:none
             overlay.style.display = 'none'; 
        }, 2000);
        
        // Init Audio
        engine.audio.init(audio);
        audio.volume = 0.5;
        audio.play();
        engine.audio.resume();
        
        // START WITH INTRO (Big Bang)
        engine.sceneDirector.loadScene('intro');
    });
    
    // Expose for debugging
    window.engine = engine;
};
