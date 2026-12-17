/**
 * @file board.js
 * @description Handles board creation, snake rendering,
 * apple placement, and obstacle generation.
 */


/**
 * Creates the game board according to the selected board size.
 * Updates the CSS grid and initializes the cells array.
 * @returns {void}
 */
function createBoard() {
    // Update the CSS grid size.
    boardElement.style.setProperty('--board-size', boardSize);

    // Adjust the minimum page width to fit the board.
    const minPageWidth = Math.max(500, (boardSize * 20) + 60);
    document.body.style.minWidth = `${minPageWidth}px`;

    // Clear the previous board.
    boardElement.innerHTML = '';
    cells = [];

    // Create and store all board cells.
    for (let i = 0; i < boardSize * boardSize; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        boardElement.appendChild(cell);
        cells.push(cell);
    }
}


/**
 * Renders the snake on the game board.
 * Distinguishes the snake's head from its body.
 * @returns {void}
 */
function drawSnake() {
    // Remove the previous snake representation.
    cells.forEach(c => c.classList.remove('snake', 'snake-head'));

    // Draw the snake according to its current positions.
    snake.forEach((index, i) => {
        if (cells[index]) {
            cells[index].classList.add(
                i === 0 ? 'snake-head' : 'snake'
            );
        }
    });
}


/**
 * Places an apple in a randomly selected available cell.
 * Handles situations where no free cells remain.
 * @returns {void}
 */
function spawnApple() {
    // Remove the previous apple.
    if (appleIndex >= 0 && cells[appleIndex]) {
        cells[appleIndex].classList.remove('apple');
    }

    // Calculate available and occupied board positions.
    const totalFreeSpace =
        (boardSize * boardSize) - obstacles.length;

    const uniqueOccupiedCells = new Set(snake).size;

    // Check whether the board has any available cells.
    if (uniqueOccupiedCells >= totalFreeSpace) {
        appleIndex = -1;

        // End the game in competitive modes.
        if (gameModeSelect.value !== '5' &&
            gameModeSelect.value !== '6' &&
            gameModeSelect.value !== '7' &&
            gameModeSelect.value !== '8') {
            return endGame();
        }

        // Wait until a cell becomes available.
        return;
    }

    // Select a cell that is not occupied by the snake
    // or an obstacle.
    do {
        appleIndex = Math.floor(
            Math.random() * (boardSize * boardSize)
        );
    } while (
        snake.includes(appleIndex) ||
        obstacles.includes(appleIndex)
    );

    cells[appleIndex].classList.add('apple');
}


/**
 * Randomly generates horizontal or vertical obstacles.
 * Each obstacle occupies two adjacent board cells.
 *
 * @param {number} plankCount - Number of obstacles to place.
 * @returns {void}
 */
function spawnObstacles(plankCount) {
    let created = 0;
    let attempts = 0;

    // Calculate the starting index of the middle row.
    const midRowStart =
        Math.floor(boardSize / 2) * boardSize;

    /**
     * Checks whether a cell is available for obstacle placement.
     *
     * @param {number} idx - Index of the cell to check.
     * @returns {boolean} True if the cell is safe.
     */
    const isCellSafe = (idx) => {
        return idx >= 0 &&
               idx < boardSize * boardSize &&
               !snake.includes(idx) &&
               idx !== appleIndex &&
               !obstacles.includes(idx) &&
               (idx < midRowStart ||
                idx > midRowStart + boardSize);
    };

    // Limit placement attempts to prevent an infinite loop.
    while (created < plankCount && attempts < 200) {
        attempts++;

        const pos1 = Math.floor(
            Math.random() * (boardSize * boardSize)
        );

        // Randomly select the obstacle orientation.
        const isHorizontal = Math.random() < 0.5;

        if (isHorizontal) {
            // Prevent horizontal obstacles from crossing rows.
            if (pos1 % boardSize === boardSize - 1)
                continue;

            const pos2 = pos1 + 1;

            if (isCellSafe(pos1) && isCellSafe(pos2)) {
                obstacles.push(pos1, pos2);

                cells[pos1].classList.add(
                    'obstacle', 'plank-h-left'
                );

                cells[pos2].classList.add(
                    'obstacle', 'plank-h-right'
                );

                created++;
            }
        } else {
            // Select the cell directly below the first cell.
            const pos2 = pos1 + boardSize;

            if (isCellSafe(pos1) && isCellSafe(pos2)) {
                obstacles.push(pos1, pos2);

                cells[pos1].classList.add(
                    'obstacle', 'plank-v-top'
                );

                cells[pos2].classList.add(
                    'obstacle', 'plank-v-bottom'
                );

                created++;
            }
        }
    }
}