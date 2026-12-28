export const MissionObjective = Object.freeze({
    INFILTRATE: 'infiltrate',
    UNLOCK_CASE: 'unlock_case',
    COLLECT_DIAMOND: 'collect_diamond',
    ESCAPE: 'escape'
});

export const ObjectiveText = Object.freeze({
    [MissionObjective.INFILTRATE]:
        'Reach the diamond exhibition',

    [MissionObjective.UNLOCK_CASE]:
        'Unlock the security display case',

    [MissionObjective.COLLECT_DIAMOND]:
        'Collect the diamond',

    [MissionObjective.ESCAPE]:
        'Return to the museum entrance'
});


export function createMission() {
    const objectives = [
        MissionObjective.INFILTRATE,
        MissionObjective.UNLOCK_CASE,
        MissionObjective.COLLECT_DIAMOND,
        MissionObjective.ESCAPE
    ];

    let currentIndex = 0;

    function getObjective() {
        return objectives[currentIndex] ?? null;
    }

    function getObjectiveText() {
        return ObjectiveText[getObjective()] ?? 'Mission complete';
    }

    function completeObjective(objective) {
        if (isComplete() || getObjective() !== objective) {
            return false;
        }

        console.log(`OBJECTIVE COMPLETED: ${objective}`);

        currentIndex++;

        console.log(`NEXT OBJECTIVE: ${getObjectiveText()}`);

        return true;
    }

    function isComplete() {
        return currentIndex >= objectives.length;
    }

    function reset() {
        currentIndex = 0;
    }

    return {
        getObjective,
        getObjectiveText,
        completeObjective,
        isComplete,
        reset
    };
}