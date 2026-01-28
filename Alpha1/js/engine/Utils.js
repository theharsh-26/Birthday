export const Utils = {
    clamp: (val, min, max) => Math.min(Math.max(val, min), max),
    lerp: (start, end, amt) => (1 - amt) * start + amt * end,
    randomRange: (min, max) => Math.random() * (max - min) + min,
    map: (value, start1, stop1, start2, stop2) => {
        return start2 + (stop2 - start2) * ((value - start1) / (stop1 - start1));
    },
    // Fast random approximation if needed, but Math.random is usually fine for JS
    // A simple hash for consistent "randomness" if we needed seeded noise
    hash: (n) => {
        return Math.sin(n) * 43758.5453123;
    }
};
