/**
 * @file controls.js
 * @description Handles user interactions, player turns,
 * AI turn scheduling, and game control events.
 */


/**
 * Handles a player's click on a selected column.
 *
 * Validates the game state, places the player's piece,
 * checks the game result, and switches turns.
 * Schedules an AI move when playing against the computer.
 *
 * @param {number} col - Selected column index.
 * @returns {void}
 */
function handleColumnClick(col) {

    // Ignore clicks when the game is inactive.
    if (!gameActive) return;

    // Prevent user interaction during the AI turn.
    if (modeSelect.value === 'ai' && currentPlayer === 2)
        return;

    // Attempt to place the player's piece.
    if (dropPiece(col, currentPlayer)) {

        // Stop if the move resulted in a win or a draw.
        if (checkEndConditions()) return;

        // Switch to the other player.
        currentPlayer = currentPlayer === 1 ? 2 : 1;

        // Update the turn indicator.
        updateTurnText();

        // Schedule the computer's move after 450 milliseconds.
        if (modeSelect.value === 'ai' &&
            currentPlayer === 2 && gameActive) {

            setTimeout(makeAIMove, 450);
        }
    }
}


// ==========================================
// Event Listeners
// ==========================================

/**
 * Resets the game when the new game button is clicked.
 */
document.getElementById('reset-btn').addEventListener('click', () => {
    initGame();
});


/**
 * Starts another game after a victory or a draw.
 */
document.getElementById('play-again-btn').addEventListener('click', () => {
    initGame();
});


/**
 * Restarts the game when the selected game mode changes.
 */
modeSelect.addEventListener('change', () => {
    initGame();
});