/**
 * @file board.js
 * @description Handles board rendering, winning cell highlighting,
 * and turn indicator updates for the Connect 4 game.
 */


/**
 * Creates and renders the Connect 4 game board in the DOM.
 *
 * Each cell represents a position in the game matrix.
 * Adds the appropriate player class and attaches
 * a click event handler to each cell.
 *
 * @returns {void}
 */
function renderBoard() {

    // Clear the previous board.
    boardEl.innerHTML = '';

    // Iterate through all rows and columns.
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {

            // Create a new board cell.
            const slot = document.createElement('div');
            slot.classList.add('slot');

            // Store the cell coordinates.
            slot.dataset.row = r;
            slot.dataset.col = c;

            // Display the piece according to its owner.
            if (grid[r][c] === 1)
                slot.classList.add('player1');

            if (grid[r][c] === 2)
                slot.classList.add('player2');

            // Handle column selection.
            slot.addEventListener('click', () => handleColumnClick(c));

            // Append the cell to the board.
            boardEl.appendChild(slot);
        }
    }
}


/**
 * Highlights the four cells that form a winning sequence.
 *
 * @param {Array<{r: number, c: number}>} cells
 * The row and column coordinates of the winning cells.
 *
 * @returns {void}
 */
function highlightWin(cells) {

    cells.forEach(cell => {

        // Locate the corresponding DOM element.
        const slot = boardEl.querySelector(
            `.slot[data-row="${cell.r}"][data-col="${cell.c}"]`
        );

        // Apply the winning cell style.
        slot.classList.add('win-highlight');
    });
}


/**
 * Updates the turn indicator according to the current
 * player and the selected game mode.
 *
 * Displays whether it is the red player's turn,
 * the yellow player's turn, or the computer's turn.
 *
 * @returns {void}
 */
function updateTurnText() {

    if (currentPlayer === 1) {

        turnIndicator.textContent = 'תור: שחקן אדום 🔴';

    } else {

        turnIndicator.textContent = modeSelect.value === 'ai'
            ? 'תור: המחשב חושב... 🟡'
            : 'תור: שחקן צהוב 🟡';
    }
}