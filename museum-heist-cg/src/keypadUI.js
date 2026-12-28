export function createKeypadUI({ onSuccess, onClose }) {
    const SECURITY_CODE = '1947';

    let enteredCode = '';

    const overlay = document.createElement('div');

    overlay.id = 'keypad-overlay';
    overlay.hidden = true;

    overlay.innerHTML = `
        <div class="keypad-panel">
            <div class="keypad-header">
                <span>MUSEUM SECURITY</span>
                <button id="keypad-close">✕</button>
            </div>

            <h2>ACCESS CONTROL</h2>

            <p>Enter the 4-digit security code</p>

            <div id="keypad-display">_ _ _ _</div>

            <div class="keypad-grid">
                ${[1, 2, 3, 4, 5, 6, 7, 8, 9]
                    .map(number => `
                        <button data-key="${number}">
                            ${number}
                        </button>
                    `).join('')}

                <button data-key="clear">CLR</button>
                <button data-key="0">0</button>
                <button data-key="enter">↵</button>
            </div>

            <div id="keypad-status">
                DISPLAY CASE LOCKED
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    const display = overlay.querySelector('#keypad-display');
    const status = overlay.querySelector('#keypad-status');

    function updateDisplay() {
        display.textContent = [
            ...enteredCode.split('').map(() => '●'),
            ...Array(4 - enteredCode.length).fill('_')
        ].join(' ');
    }

    function open() {
        enteredCode = '';
        status.textContent = 'DISPLAY CASE LOCKED';
        status.style.color = '';
        updateDisplay();

        overlay.hidden = false;
    }

    function close() {
        overlay.hidden = true;
        onClose?.();
    }

    function isOpen() {
        return !overlay.hidden;
    }

    function submitCode() {
        if (enteredCode === SECURITY_CODE) {
            status.textContent = 'ACCESS GRANTED';
            status.style.color = '#4ade80';

            onSuccess?.();
        } else {
            status.textContent = 'ACCESS DENIED';
            status.style.color = '#ef4444';

            enteredCode = '';
            updateDisplay();
        }
    }

    overlay.querySelectorAll('[data-key]').forEach(button => {
        button.addEventListener('click', () => {
            const key = button.dataset.key;

            if (key === 'clear') {
                enteredCode = '';
            } else if (key === 'enter') {
                submitCode();
                return;
            } else if (enteredCode.length < 4) {
                enteredCode += key;
            }

            updateDisplay();
        });
    });

    overlay.querySelector('#keypad-close')
        .addEventListener('click', close);

    overlay.addEventListener('click', event => {
        event.stopPropagation();
    });

    return {
        open,
        close,
        isOpen
    };
}