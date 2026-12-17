/**
 * @file main.js
 * @description Manages the Snake game lifecycle,
 * including session validation, initialization,
 * game termination, and victory handling.
 */


// ==========================================
// Session Validation
// ==========================================

// Ensure that the user is logged in.
if (!getCurrentUser()) {
    window.location.href = '../index.html';
}


// ==========================================
// Game Lifecycle
// ==========================================

/**
 * Initializes and starts a new Snake game.
 *
 * Resets the game state, initializes the snake according
 * to the selected game mode, prepares the game board,
 * and starts the movement timer.
 *
 * @returns {void}
 */
function startGame() {

    // Stop any previous movement timer.
    clearInterval(gameInterval);

    // Hide the game-over panel.
    gameOverBox.classList.add('hidden');

    // Reset score and apple counters.
    score = 0;
    applesEaten = 0;

    scoreElement.textContent = score;
    applesElement.textContent = applesEaten;

    endtBtn.disabled = false;

    // Calculate the center position of the board.
    const midRow = Math.floor(boardSize / 2);
    const midCol = Math.floor(boardSize / 2);
    const center = (midRow * boardSize) + midCol;

    // Initialize the snake according to the game mode.
    if (gameModeSelect.value === '6' ||
        gameModeSelect.value === '8') {

        // Reverse Snake: fill the entire board.
        snake = [];

        for (let r = 0; r < boardSize; r++) {
            for (let c = 0; c < boardSize; c++) {

                // Create a continuous zigzag pattern.
                const col = r % 2 === 0
                    ? c
                    : (boardSize - 1 - c);

                snake.push(r * boardSize + col);
            }
        }

        snake.reverse();

    } else if (boardSize !== 5) {

        // Standard Snake: start with three segments.
        snake = [center, center - 1, center - 2];

    } else if (boardSize === 5) {

        // Small board: start with one segment.
        snake = [center];
    }

    // Reset movement and game state.
    direction = 1;
    nextDirection = 1;
    score = 0;
    applesEaten = 0;

    scoreElement.textContent = score;

    isGameRunning = true;
    isPaused = false;

    // Disable configuration changes during gameplay.
    gameModeSelect.disabled = true;
    difficultySelect.disabled = true;
    boardSizeSelect.disabled = true;

    // Update the control buttons.
    startBtn.textContent = 'השהה ⏸️';

    startBtn.classList.add('nav-active-border');
    endtBtn.classList.add('nav-active-border');

    // Clear the board and render the initial state.
    cells.forEach(c => c.className = 'cell');

    drawSnake();
    spawnApple();

    // Reset and generate obstacles if required.
    obstacles = [];

    if (gameModeSelect.value === '3' ||
        gameModeSelect.value === '4') {

        spawnObstacles(8);
    }

    // Start the movement timer according to difficulty.
    const speed = parseInt(difficultySelect.value);

    gameInterval = setInterval(moveSnake, speed);
}


/**
 * Ends the current Snake game.
 *
 * Stops the movement timer, displays the final result,
 * saves game activity, and restores the control buttons
 * and configuration options.
 *
 * @returns {void}
 */
function endGame() {

    // Stop the active game.
    isGameRunning = false;
    clearInterval(gameInterval);

    const mode = gameModeSelect.value;

    // Display the appropriate final message.
    if (mode === '7' || mode === '8') {

        finalScoreText.textContent =
            `הבוט סיים לרוץ! נאכלו ${applesEaten} תפוחים `;

    } else {

        finalScoreText.textContent =
            `צברת ${score} נקודות (${applesEaten} תפוחים)!`;
    }

    // Display the game-over panel.
    gameOverBox.classList.remove('hidden');

    // Save game activity if at least one apple was eaten.
    if (applesEaten) {

        recordGameActivity(
            'סנייק',
            score,
            ` ${applesEaten} תפוחים`
        );
    }

    // Enable configuration options.
    difficultySelect.disabled = false;
    gameModeSelect.disabled = false;
    boardSizeSelect.disabled = false;

    // Reset game state and control buttons.
    endtBtn.disabled = true;

    isGameRunning = false;
    isPaused = false;

    startBtn.textContent = 'התחל משחק ▶️';

    startBtn.classList.remove('nav-active-border');
    endtBtn.classList.remove('nav-active-border');
}


/**
 * Handles victory in Reverse Snake game modes.
 *
 * Stops the game when the snake shrinks to one segment,
 * displays a victory message, records game activity,
 * and restores the configuration options.
 *
 * @returns {void}
 */
function winReverseSnake() {

    // Stop the game and movement timer.
    isGameRunning = false;
    isPaused = false;

    clearInterval(gameInterval);

    const mode = gameModeSelect.value;

    // Display a victory message according to the game mode.
    if (mode === '8') {

        finalScoreText.textContent =
            `הבוט ניצח! הוא כיווץ את כל הנחש ואכל ${applesEaten} תפוחים 🤖🏆`;

    } else {

        finalScoreText.textContent =
            `אלוף! כיווצת את הנחש עד הסוף ושיחקת לשם שמיים 🏆`;
    }

    // Display the victory panel.
    gameOverBox.classList.remove('hidden');

    // Save the game activity.
    recordGameActivity(
        'סנייק',
        score,
        `${applesEaten} תפוחים`
    );

    // Enable configuration options.
    difficultySelect.disabled = false;
    gameModeSelect.disabled = false;
    boardSizeSelect.disabled = false;

    // Restore the control buttons.
    endtBtn.disabled = true;

    startBtn.textContent = 'התחל משחק ▶️';

    startBtn.classList.remove('nav-active-border');
    endtBtn.classList.remove('nav-active-border');
}


// ==========================================
// Game Initialization
// ==========================================

// Build the initial board when the page loads.
createBoard();