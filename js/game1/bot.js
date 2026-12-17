/**
 * @file bot.js
 * @description Handles automatic snake movement in bot game modes.
 */

/**
 * Calculates the next movement direction for the automatic bot.
 * Supports game modes 7 and 8.
 *
 * Considers shortcuts through the board boundaries and randomly
 * selects between valid directions toward the apple.
 *
 * @returns {void}
 */
function autoSteerBot() {

    // Skip movement calculation if no apple exists.
    if (appleIndex === -1) return;

    // Calculate the snake's head coordinates.
    const head = snake[0];
    const headRow = Math.floor(head / boardSize);
    const headCol = head % boardSize;

    // Calculate the apple's coordinates.
    const appleRow = Math.floor(appleIndex / boardSize);
    const appleCol = appleIndex % boardSize;

    // Calculate the distance between the head and the apple.
    let rowDiff = appleRow - headRow;
    let colDiff = appleCol - headCol;

    // Consider shorter paths through the board boundaries.
    if (Math.abs(rowDiff) > boardSize / 2) {
        rowDiff = -rowDiff;
    }

    if (Math.abs(colDiff) > boardSize / 2) {
        colDiff = -colDiff;
    }

    // Store possible movement directions.
    let possibleMoves = [];

    // Select directions toward the apple without reversing.
    if (rowDiff > 0 && direction !== -boardSize)
        possibleMoves.push(boardSize);

    if (rowDiff < 0 && direction !== boardSize)
        possibleMoves.push(-boardSize);

    if (colDiff > 0 && direction !== -1)
        possibleMoves.push(1);

    if (colDiff < 0 && direction !== 1)
        possibleMoves.push(-1);

    if (possibleMoves.length > 0) {

        // Randomly select one of the available directions.
        const randomIndex = Math.floor(
            Math.random() * possibleMoves.length
        );

        nextDirection = possibleMoves[randomIndex];

    } else {

        // Handle cases where the apple is directly behind the snake.
        if (direction === 1 || direction === -1) {
            nextDirection = headRow > 0 ? -boardSize : boardSize;
        } else {
            nextDirection = headCol > 0 ? -1 : 1;
        }
    }
}