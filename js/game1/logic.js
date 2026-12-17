/**
 * @file logic.js
 * @description Handles the core Snake game logic,
 * including movement, collisions, scoring and snake growth.
 */

/**
 * Performs a single movement step of the snake.
 *
 * Handles board boundaries, collisions, apple consumption,
 * score updates and Reverse Snake victory conditions.
 *
 * @returns {void}
 */
function moveSnake() {
    const mode = gameModeSelect.value;

    // Update the movement direction in automatic bot modes.
    if (mode === '7' || mode === '8') {
        autoSteerBot();
    }

    // Calculate the next position of the snake's head.
    direction = nextDirection;
    const head = snake[0];
    let newHead = head + direction;

    // Detect movement beyond the board boundaries.
    const atTop =
        direction === -boardSize && head < boardSize;

    const atBottom =
        direction === boardSize &&
        head >= boardSize * (boardSize - 1);

    const atRight =
        direction === 1 && head % boardSize === boardSize - 1;

    const atLeft =
        direction === -1 && head % boardSize === 0;

    // End the game upon hitting a wall in modes 1 and 3.
    if (mode === '1' || mode === '3') {
        if (atTop || atBottom || atRight || atLeft) {
            return endGame();
        }
    }

    // Allow movement through walls in wraparound modes.
    else if (['2', '4', '5', '6', '7', '8'].includes(mode)) {
        if (atRight)
            newHead = head - (boardSize - 1);

        else if (atLeft)
            newHead = head + (boardSize - 1);

        else if (atTop)
            newHead = head + boardSize * (boardSize - 1);

        else if (atBottom)
            newHead = head - boardSize * (boardSize - 1);
    }

    // Detect collisions with the snake's body or obstacles.
    // Self-collision is disabled in training and bot modes.
    const hitSelf =
        snake.includes(newHead) &&
        !['5', '6', '7', '8'].includes(mode);

    const hitObstacle = obstacles.includes(newHead);

    if (hitSelf || hitObstacle) {
        return endGame();
    }

    // Insert the new head at the beginning of the snake.
    snake.unshift(newHead);

    // Check whether the snake has eaten an apple.
    if (newHead === appleIndex) {
        applesEaten++;
        applesElement.textContent = applesEaten;

        // Retrieve the score multiplier for the selected difficulty.
        const multiplier = parseInt(
            difficultySelect.selectedOptions[0].dataset.mult
        );

        // Update the score only in competitive game modes.
        if (!['5', '6', '7', '8'].includes(mode)) {
            score += multiplier;
            scoreElement.textContent = score;
        }

        // Shrink the snake in Reverse Snake modes.
        if (mode === '6' || mode === '8') {
            snake.pop();
            snake.pop();

            // Check the victory condition.
            if (snake.length <= 1) {
                drawSnake();
                return winReverseSnake();
            }
        }

        // Generate a new apple.
        spawnApple();

    } else {
        // Remove the tail to maintain the current snake length.
        snake.pop();
    }

    // Attempt to place an apple if the board was previously full.
    if (appleIndex === -1) {
        spawnApple();
    }

    // Render the updated snake on the board.
    drawSnake();
}