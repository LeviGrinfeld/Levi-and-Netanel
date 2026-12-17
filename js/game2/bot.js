/**
 * @file bot.js
 * @description Handles AI move selection and execution
 * in the Connect 4 game.
 * Supports multiple difficulty levels with different
 * decision-making strategies.
 */


/**
 * Selects a column using the easy difficulty strategy.
 *
 * Randomly selects one of the available columns
 * without considering winning moves or opponent threats.
 *
 * @param {number[][]} grid - The current game board.
 * @returns {number|null} The selected column index,
 * or null if no valid moves are available.
 */
function chooseEasyMove(grid) {

    // Store all available columns.
    const availableCols = [];

    // Find columns that contain available space.
    for (let c = 0; c < grid[0].length; c++) {
        if (grid[0][c] === 0) {
            availableCols.push(c);
        }
    }

    // Return null if no moves are available.
    if (availableCols.length === 0) {
        return null;
    }

    // Randomly select an available column.
    const chosenCol = availableCols[
        Math.floor(Math.random() * availableCols.length)
    ];

    return chosenCol;
}


/**
 * Executes the computer's turn.
 *
 * Selects a move according to the chosen difficulty level,
 * places the computer's piece, checks the game result,
 * and returns control to the human player if the game
 * is still active.
 *
 * @returns {void}
 */
function makeAIMove() {

    // Ignore the move if the game has already ended.
    if (!gameActive) return;

    // Store the column selected by the AI strategy.
    let chosenCol;

    // Select a move using the medium difficulty strategy.
    if (difficultySelect.value === 'medium') {
        chosenCol = chooseMediumMove(grid);
    }

    // Select a move using the easy difficulty strategy.
    else if (difficultySelect.value === 'easy') {
        chosenCol = chooseEasyMove(grid);
    }

    // Stop if no valid move is available.
    if (chosenCol === null) {
        return;
    }

    // Place the computer's yellow piece.
    dropPiece(chosenCol, 2);

    // Check whether the move resulted in a victory or a draw.
    if (!checkEndConditions()) {

        // Return control to the human player.
        currentPlayer = 1;

        // Update the turn indicator.
        updateTurnText();
    }
}


/**
 * Selects a column using the medium difficulty strategy.
 *
 * The strategy follows three priorities:
 * 1. Perform an immediate winning move.
 * 2. Block an opponent's immediate winning move.
 * 3. Select a random available column.
 *
 * @param {number[][]} grid - The current game board.
 * @returns {number|null} The selected column index,
 * or null if no valid moves are available.
 */
function chooseMediumMove(grid) {

    // Find all columns that allow the computer to win.
    const winningCols = findWinningColumns(grid, 2);

    // Prioritize an immediate winning move.
    if (winningCols.length > 0) {
        return winningCols[0];
    }

    // Find all columns that allow the opponent to win.
    const blockingCols = findWinningColumns(grid, 1);

    // Block the opponent's immediate winning move.
    if (blockingCols.length > 0) {
        return blockingCols[0];
    }

    // If no winning or blocking move exists,
    // select a random available column.
    return chooseEasyMove(grid);
}