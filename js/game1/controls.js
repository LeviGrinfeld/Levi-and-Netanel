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