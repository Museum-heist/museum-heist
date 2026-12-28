export function createGameUI(onStart) {
    const failureScreen = document.createElement('div');

    failureScreen.id = 'failure-screen';
    failureScreen.hidden = true;

    failureScreen.innerHTML = `
        <div class="failure-panel">
            <span class="failure-label">
                SECURITY BREACH
            </span>

            <h1>MISSION FAILED</h1>

            <p id="failure-reason"></p>

            <button id="retry-button">
                RETRY MISSION
            </button>
        </div>
    `;

    document.body.appendChild(failureScreen);
    const retryButton = failureScreen.querySelector(
    '#retry-button'
    );

    retryButton.addEventListener('click', (event) => {
        event.stopPropagation();
        window.location.reload();
    });

    const failureReason = failureScreen.querySelector(
        '#failure-reason'
    );

    function showFailure(reason) {
        failureReason.textContent = reason;
        failureScreen.hidden = false;
    }

    function hideFailure() {
        failureScreen.hidden = true;
    }


    const victoryScreen = document.createElement('div');

    victoryScreen.id = 'victory-screen';
    victoryScreen.hidden = true;

    victoryScreen.innerHTML = `
        <div class="victory-panel">
            <div class="victory-icon">◆</div>

            <span class="victory-label">
                OPERATION COMPLETE
            </span>

            <h1>MISSION SUCCESSFUL</h1>

            <p>
                The diamond has been secured.
                You successfully escaped the museum.
            </p>

            <div class="victory-status">
                ✓ ALL OBJECTIVES COMPLETED
            </div>

            <button id="play-again-button">
                PLAY AGAIN
            </button>
        </div>
    `;

    document.body.appendChild(victoryScreen);

    victoryScreen.querySelector('#play-again-button')
        .addEventListener('click', (event) => {
            event.stopPropagation();
            window.location.reload();
        });

    function showVictory() {
        victoryScreen.hidden = false;
    }

   // Mission briefing screen
    const startScreen = document.createElement('div');

    startScreen.id = 'start-screen';

    startScreen.innerHTML = `
        <div class="start-panel">

            <div class="start-icon">◆</div>

            <span class="start-label">
                A FIRST-PERSON STEALTH EXPERIENCE
            </span>

            <h1>MUSEUM HEIST</h1>
            <h2>LASER ESCAPE</h2>

            <div class="briefing-section">
                <h3>MISSION BRIEFING</h3>

                <p>
                    Infiltrate the museum, avoid the security
                    systems, unlock the exhibition case,
                    secure the diamond and escape undetected.
                </p>
            </div>

            <div class="briefing-section">
                <h3>CONTROLS</h3>

                <div class="control-row">
                    <kbd>W A S D</kbd>
                    <span>Movement</span>
                </div>

                <div class="control-row">
                    <kbd>MOUSE</kbd>
                    <span>Look around</span>
                </div>

                <div class="control-row">
                    <kbd>E</kbd>
                    <span>Interact</span>
                </div>

                <div class="control-row">
                    <kbd>ESC</kbd>
                    <span>Release cursor</span>
                </div>
            </div>

            <div class="mission-intelligence">
                <h3>CLASSIFIED INTELLIGENCE</h3>
                <p>Security access code: <strong>1947</strong></p>
            </div>

            <button id="start-button">
                BEGIN MISSION
            </button>

            <div class="start-footer">
                COMPUTER GRAPHICS PROJECT · 2026
            </div>

        </div>
    `;

    document.body.appendChild(startScreen);

    startScreen.querySelector('#start-button')
        .addEventListener('click', (event) => {
            event.stopPropagation();
            onStart();
        });

    function hideStart() {
        startScreen.hidden = true;
    }

    function isStartVisible() {
        return !startScreen.hidden;
    }

    return {
        showFailure,
        hideFailure,
        showVictory,
        hideStart,
        isStartVisible
    };
}
