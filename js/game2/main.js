/**
 * @file main.js
 * @description Manages session validation,
 * game initialization, and game resetting.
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
 * Initializes or resets the Connect 4 game.
 *
 * Creates an empty two-dimensional game matrix,
 * resets the current player and game state,
 * hides the winner banner, and renders the board.
 *
 * @returns {void}
 */
function initGame() {

    // Create an empty game matrix.
    grid = Array.from(
        { length: ROWS },
        () => Array(COLS).fill(0)
    );

    // Set the red player as the starting player.
    currentPlayer = 1;

    // Activate the game.
    gameActive = true;

    // Hide the previous game result.
    winnerBanner.classList.add('hidden');

    // Update the current turn indicator.
    updateTurnText();

    // Create and display the game board.
    renderBoard();
}


// ==========================================
// Game Initialization
// ==========================================

// Initialize the game when the page loads.
initGame();