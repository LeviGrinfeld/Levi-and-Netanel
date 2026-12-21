/**
 * @file controls.js
 * @description Handles keyboard input, game control buttons,
 * and board size selection for the Snake game.
 */


/**
 * Handles keyboard input during gameplay.
 * Updates the snake's next movement direction and
 * prevents the player from reversing direction.
 *
 * Keyboard controls are disabled when the game is paused,
 * inactive, or running in automatic bot mode.
 *
 * @param {KeyboardEvent} e - The keyboard event.
 * @returns {void}
 */
document.addEventListener('keydown', (e) => {
    const mode = gameModeSelect.value;

    // Ignore keyboard input when manual control is disabled.
    if (!isGameRunning || isPaused ||
        mode === '7' || mode === '8') {
        return;
    }

    // Prevent page scrolling when using the arrow keys.
    if (['ArrowUp', 'ArrowDown',
         'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }

    // Update direction without allowing a 180-degree turn.
    if (e.key === 'ArrowRight' && direction !== -1)
        nextDirection = 1;

    else if (e.key === 'ArrowLeft' && direction !== 1)
        nextDirection = -1;

    else if (e.key === 'ArrowUp' && direction !== boardSize)
        nextDirection = -boardSize;

    else if (e.key === 'ArrowDown' && direction !== -boardSize)
        nextDirection = boardSize;
});


/**
 * Handles the start button click event.
 * Starts, pauses, or resumes the game according
 * to its current state.
 *
 * @returns {void}
 */
startBtn.addEventListener('click', () => {

    if (!isGameRunning) {

        // State 1: Start a new game.
        startGame();

    } else if (!isPaused) {

        // State 2: Pause the active game.
        isPaused = true;
        clearInterval(gameInterval);
        startBtn.textContent = 'המשך ▶️';

    } else {

        // State 3: Resume the paused game.
        isPaused = false;

        const speed = parseInt(difficultySelect.value);
        gameInterval = setInterval(moveSnake, speed);

        startBtn.textContent = 'השהה ⏸️';
    }
});


/**
 * Handles the end button click event.
 * Terminates the current game if it is active.
 *
 * @returns {void}
 */
endtBtn.addEventListener('click', () => {

    if (isGameRunning) {
        endGame();
    }
});


/**
 * Handles changes to the selected board size.
 * Updates the shared board size variable and
 * recreates the game board.
 *
 * @returns {void}
 */
boardSizeSelect.addEventListener('change', () => {

    // Retrieve the selected board size.
    boardSize = parseInt(boardSizeSelect.value);

    // Update the CSS grid size.
    boardElement.style.setProperty('--board-size', boardSize);

    // Rebuild the game board.
    createBoard();
});

// ==========================================
// Floating joystick (phones)
// ==========================================
//
// Locked   (🔒): the base stays pinned where it is; dragging the knob
//                steers the snake.
// Unlocked (🔓): dragging anywhere on the joystick moves the whole
//                joystick; tap the lock again to pin it in place.
// The position and lock state are remembered in localStorage.

(function initFloatingJoystick() {
    const joystick = document.getElementById('floating-joystick');
    const knob = document.getElementById('joystick-knob');
    const lockBtn = document.getElementById('joystick-lock');
    const hint = document.getElementById('joystick-hint');
    if (!joystick || !knob || !lockBtn || !hint) return;

    const STORAGE_KEY = 'snakeFloatingJoystick';
    const DEAD_ZONE = 14;   // px from the center before a direction registers
    const MAX_KNOB = 38;    // how far the knob can travel from the center

    let locked = true;
    let activePointerId = null;
    let dragMode = null;    // 'steer' | 'move'
    let grabOffsetX = 0;
    let grabOffsetY = 0;

    function loadSaved() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
        } catch {
            return {};
        }
    }

    function save() {
        try {
            const rect = joystick.getBoundingClientRect();
            localStorage.setItem(STORAGE_KEY, JSON.stringify({
                left: rect.left,
                top: rect.top,
                locked
            }));
        } catch {
            // Private mode / storage unavailable: the joystick still works.
        }
    }

    function clampPosition(left, top) {
        const margin = 6;
        const maxLeft = window.innerWidth - joystick.offsetWidth - margin;
        const maxTop = window.innerHeight - joystick.offsetHeight - 34;
        return {
            left: Math.min(Math.max(left, margin), Math.max(margin, maxLeft)),
            top: Math.min(Math.max(top, margin), Math.max(margin, maxTop))
        };
    }

    function placeAt(left, top) {
        const pos = clampPosition(left, top);
        joystick.style.left = `${pos.left}px`;
        joystick.style.top = `${pos.top}px`;
        joystick.style.bottom = 'auto';
    }

    function applyLockState() {
        joystick.classList.toggle('is-locked', locked);
        lockBtn.textContent = locked ? '🔒' : '🔓';
        lockBtn.setAttribute('aria-pressed', String(locked));
        lockBtn.setAttribute(
            'aria-label',
            locked
                ? 'שחרר את הג׳ויסטיק כדי להזיז אותו'
                : 'קבע את הג׳ויסטיק במקום הזה'
        );
        hint.textContent = locked ? 'מקובע' : 'גרור למקום נוח ואז נעל 🔒';
    }

    function resetKnob() {
        knob.style.transform = 'translate(-50%, -50%)';
    }

    function steer(dx, dy) {
        const mode = gameModeSelect.value;
        if (!isGameRunning || isPaused || mode === '7' || mode === '8') return;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < DEAD_ZONE) return;

        // Same no-180-degree-turn rule as the keyboard controls.
        if (Math.abs(dx) > Math.abs(dy)) {
            if (dx > 0 && direction !== -1) nextDirection = 1;
            else if (dx < 0 && direction !== 1) nextDirection = -1;
        } else {
            if (dy > 0 && direction !== -boardSize) nextDirection = boardSize;
            else if (dy < 0 && direction !== boardSize) nextDirection = -boardSize;
        }
    }

    function handleSteerPointer(e) {
        const rect = joystick.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        let dx = e.clientX - centerX;
        let dy = e.clientY - centerY;

        const distance = Math.hypot(dx, dy);
        if (distance > MAX_KNOB) {
            dx = (dx / distance) * MAX_KNOB;
            dy = (dy / distance) * MAX_KNOB;
        }

        knob.style.transform =
            `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
        steer(dx, dy);
    }

    lockBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
    lockBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        locked = !locked;
        resetKnob();
        applyLockState();
        save();
    });

    joystick.addEventListener('pointerdown', (e) => {
        if (e.target === lockBtn) return;
        e.preventDefault();
        activePointerId = e.pointerId;
        joystick.setPointerCapture(e.pointerId);

        if (locked) {
            dragMode = 'steer';
            handleSteerPointer(e);
        } else {
            dragMode = 'move';
            const rect = joystick.getBoundingClientRect();
            grabOffsetX = e.clientX - rect.left;
            grabOffsetY = e.clientY - rect.top;
        }
    });

    joystick.addEventListener('pointermove', (e) => {
        if (e.pointerId !== activePointerId) return;
        e.preventDefault();

        if (dragMode === 'steer') {
            handleSteerPointer(e);
        } else if (dragMode === 'move') {
            placeAt(e.clientX - grabOffsetX, e.clientY - grabOffsetY);
        }
    });

    function endPointer(e) {
        if (e.pointerId !== activePointerId) return;
        if (dragMode === 'move') save();
        activePointerId = null;
        dragMode = null;
        resetKnob();
    }

    joystick.addEventListener('pointerup', endPointer);
    joystick.addEventListener('pointercancel', endPointer);

    window.addEventListener('resize', () => {
        const rect = joystick.getBoundingClientRect();
        placeAt(rect.left, rect.top);
    });

    // Restore the remembered position and lock state.
    const saved = loadSaved();
    if (typeof saved.locked === 'boolean') locked = saved.locked;
    if (Number.isFinite(saved.left) && Number.isFinite(saved.top)) {
        placeAt(saved.left, saved.top);
    }
    applyLockState();
})();
