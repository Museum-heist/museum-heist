export function createSecurityAlarm() {
    let active = false;
    let reason = null;

    // Create the visual alarm overlay
    const overlay = document.createElement('div');
    overlay.id = 'alarm-overlay';

    document.body.appendChild(overlay);

    function trigger(source) {
        if (active) return;

        active = true;
        reason = source;

        // Activate the red alarm effect
        overlay.classList.add('active');

        console.warn(`SECURITY ALARM: ${source}`);
    }

    function reset() {
        active = false;
        reason = null;

        // Remove the red alarm effect
        overlay.classList.remove('active');
    }

    function isActive() {
        return active;
    }

    function getReason() {
        return reason;
    }

    return {
        trigger,
        reset,
        isActive,
        getReason
    };
}