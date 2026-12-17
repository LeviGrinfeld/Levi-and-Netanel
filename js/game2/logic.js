/**
 * @file logic.js
 * @description Handles the core Connect 4 game logic,
 * including piece placement, win detection, draw detection,
 * and score recording.
 */


/**
 * Drops a player's piece into the lowest available
 * cell of the selected column and updates the DOM.
 *
 * @param {number} col - Selected column index.
 * @param {number} player - Player identifier (1 or 2).
 * @returns {boolean} True if the piece was placed successfully,
 * or false if the column is full.
 */
function dropPiece(col, player) {

    // Search from the bottom row toward the top.
    for (let r = ROWS - 1; r >= 0; r--) {

        // Check whether the current cell is empty.
        if (grid[r][col] === 0) {

            // Update the game matrix.
            grid[r][col] = player;

            // Locate the corresponding DOM element.
            const slot = boardEl.querySelector(
                `.slot[data-row="${r}"][data-col="${col}"]`
            );

            // Apply the appropriate player color.
            slot.classList.add(
                player === 1 ? 'player1' : 'player2'
            );

            return true;
        }
    }

    // The selected column is full.
    return false;
}


/**
 * Checks whether the current player has won
 * or whether the game has ended in a draw.
 *
 * Updates the game state, displays the final result,
 * and records game activity when required.
 *
 * @returns {boolean} True if the game has ended,
 * or false if the game should continue.
 */
function checkEndConditions() {

    // Search for a winning sequence.
    const winCells = findWinningCells(currentPlayer);

    if (winCells) {

        // Stop the game and highlight the winning cells.
        gameActive = false;
        highlightWin(winCells);

        // Determine the current game mode.
        const isAI = modeSelect.value === 'ai';
        let message = '';

        // Handle a victory by the red player.
        if (currentPlayer === 1) {

            message = isAI
                ? 'ניצחת את המחשב! 🎉 (+100 נקודות)'
                : 'שחקן אדום ניצח! 🔴';

            // Award points for defeating the computer.
            if (isAI) {
                recordGameActivity(
                    '4 בשורה',
                    100,
                    'ניצחון על המחשב'
                );
            }

        } else {

            // Handle a victory by the yellow player.
            message = isAI
                ? 'המחשב ניצח הפעם 🤖'
                : 'שחקן צהוב ניצח! 🟡';
        }

        // Display the victory message.
        winnerText.textContent = message;
        winnerBanner.classList.remove('hidden');

        return true;
    }

    // Check for a draw when the board is full.
    if (grid[0].every(cell => cell !== 0)) {

        gameActive = false;

        winnerText.textContent =
            'תיקו! הלוח מלא 🤝 (+25 נקודות)';

        // Record the draw and award 25 points.
        recordGameActivity('4 בשורה', 25, 'תיקו');

        winnerBanner.classList.remove('hidden');

        return true;
    }

    // The game should continue.
    return false;
}


/**
 * Searches the game board for four consecutive pieces
 * belonging to the specified player.
 *
 * Checks horizontal, vertical, and both diagonal directions.
 *
 * @param {number} player - Player identifier (1 or 2).
 * @returns {Array<{r: number, c: number}>|null}
 * Coordinates of the four winning cells, or null
 * if no winning sequence exists.
 */
function findWinningCells(player, gridToCheck = grid) {

    // Define the four possible winning directions.
    const directions = [
        { dr: 0, dc: 1 },  // Horizontal
        { dr: 1, dc: 0 },  // Vertical
        { dr: 1, dc: 1 },  // Descending diagonal
        { dr: 1, dc: -1 }  // Ascending diagonal
    ];

    // Iterate through every cell on the board.
    for (let r = 0; r < gridToCheck.length; r++) {
        for (let c = 0; c < gridToCheck[0].length; c++) {

            // Skip cells that do not belong to the player.
            if (gridToCheck[r][c] !== player) continue;

            // Search for a winning sequence in each direction.
            for (const dir of directions) {

                const cells = [];

                for (let step = 0; step < 4; step++) {

                    // Calculate the next cell coordinates.
                    const nr = r + dir.dr * step;
                    const nc = c + dir.dc * step;

                    // Validate the coordinates and player ownership.
                    if (nr >= 0 && nr < gridToCheck.length &&
                        nc >= 0 && nc < gridToCheck[0].length &&
                        gridToCheck[nr][nc] === player) {

                        cells.push({ r: nr, c: nc });

                    } else {

                        // Stop searching in this direction.
                        break;
                    }
                }

                // Return the coordinates of a winning sequence.
                if (cells.length === 4) {
                    return cells;
                }
            }
        }
    }

    // No winning sequence was found.
    return null;
}
function copyGrid(originalGrid) {

    // Create a new grid with the same dimensions.
    const newGrid = Array.from({ length: originalGrid.length }, () =>
        Array(originalGrid[0].length).fill(0)
    );
    for (let r = 0; r < originalGrid.length; r++) {
        for (let c = 0; c < originalGrid[0].length; c++) {
            newGrid[r][c] = originalGrid[r][c];
        }       
    }
    return newGrid;
}
function simulateMove(grid, col, player) {
    const newGrid = copyGrid(grid);
    for (let r = grid.length - 1; r >= 0; r--) {
        if (newGrid[r][col] === 0) {
            newGrid[r][col] = player;
             return newGrid;
        }
    }
    return null; // Column is full
}
function findWinningColumns(grid, currentPlayer) {
    const winningCols = [];
    for (let c = 0; c < grid[0].length; c++) {
        const simulatedGrid = simulateMove(grid, c, currentPlayer);
        if (simulatedGrid && findWinningCells(currentPlayer, simulatedGrid)) {
            winningCols.push(c);
        }
    }
    return winningCols;
}