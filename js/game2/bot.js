/**
 * @file bot.js
 * @description Handles automatic computer moves
 * in the Connect 4 game.
 */


/**
 * Performs a computer move by randomly selecting
 * an available column on the game board.
 *
 * Checks the game result after placing a piece
 * and returns control to the human player
 * if the game is still active.
 *
 * @returns {void}
 */
function makeAIMove() {

    // Ignore the move if the game has already ended.
    if (!gameActive) return;

    // Store all columns that contain available space.
    const availableCols = [];

    // Check the top cell of each column.
    for (let c = 0; c < COLS; c++) {
        if (grid[0][c] === 0) {
            availableCols.push(c);
        }
    }

    // Perform a move if at least one column is available.
    if (availableCols.length > 0) {

        // Randomly select an available column.
        const chosenCol = availableCols[
            Math.floor(Math.random() * availableCols.length)
        ];

        // Place the computer's yellow piece.
        dropPiece(chosenCol, 2);

        // Check for a victory or a draw.
        if (!checkEndConditions()) {

            // Return control to the human player.
            currentPlayer = 1;

            // Update the turn indicator.
            updateTurnText();
        }
    }
}