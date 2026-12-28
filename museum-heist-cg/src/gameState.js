export const GameState = Object.freeze({
    READY: 'ready',
    PLAYING: 'playing',
    DIAMOND_COLLECTED: 'diamond_collected',
    FAILED: 'failed',
    WON: 'won'
});


export function createGameState() {
    let currentState = GameState.READY;

    function getState() {
        return currentState;
    }

    function setState(newState) {
        if (currentState === newState) return;

        const previousState = currentState;
        currentState = newState;

        console.log(
            `GAME STATE: ${previousState} → ${currentState}`
        );
    }

    function isPlaying() {
        return (
            currentState === GameState.PLAYING ||
            currentState === GameState.DIAMOND_COLLECTED
        );
    }

    function reset() {
        setState(GameState.READY);
    }

    return {
        getState,
        setState,
        isPlaying,
        reset
    };
}