export function debugLog(...args) {
    if (process.env.DEBUG_LOGS === 'true') {
        console.log(...args);
    }
}

export function debugError(...args) {
    if (process.env.DEBUG_LOGS === 'true') {
        console.error(...args);
    }
}