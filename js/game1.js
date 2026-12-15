/**
 * DOM-based Snake game without Canvas.
 * Includes difficulty levels, timer-based movement, and LocalStorage score saving.
 */

// Security check: ensure the user is logged in.
if (!getCurrentUser()) {
    window.location.href = '../index.html';
}


const boardElement = document.getElementById('game-board');
const scoreElement = document.getElementById('current-score');
const difficultySelect = document.getElementById('difficulty');
const startBtn = document.getElementById('start-btn');
const endtBtn = document.getElementById('end-btn');
const gameOverBox = document.getElementById('game-over-box');
const finalScoreText = document.getElementById('final-score-text');
const applesElement = document.getElementById('apples-count');

const boardSizeSelect = document.getElementById('board-size');
const gameModeSelect = document.getElementById('game-mode');

let boardSize = 20;
let isPaused = false;
let obstacles = [];
let cells = [];
let snake = [];
let appleIndex = 0;
let direction = 1; // 1: right, -1: left, -20: up, 20: down
let nextDirection = 1;
let score = 0;
let applesEaten = 0;
let gameInterval = null;
let isGameRunning = false;



/**
 * Creates the board cells in the DOM.
 */
function createBoard() {
    boardElement.style.setProperty('--board-size', boardSize); // Updates the CSS automatically.
    const minPageWidth = Math.max(500, (boardSize * 20) + 60);
    document.body.style.minWidth = `${minPageWidth}px`;

    boardElement.innerHTML = '';
    cells = [];
    for (let i = 0; i < boardSize * boardSize; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        boardElement.appendChild(cell);
        cells.push(cell);
    }
}


/**
 * Initializes and starts a new game.
 */
function startGame() {
    clearInterval(gameInterval);
    gameOverBox.classList.add('hidden');
    score = 0;
    applesEaten = 0;
    scoreElement.textContent = score;
    applesElement.textContent = applesEaten;

    const midRow = Math.floor(boardSize / 2);
    const midCol = Math.floor(boardSize / 2);
    const center = (midRow * boardSize) + midCol;

    // Reset variables.
       if (gameModeSelect.value === '6') {
        snake = [];
        for (let r = 0; r < boardSize; r++) {
            for (let c = 0; c < boardSize; c++) {
                const col = r % 2 === 0 ? c : (boardSize - 1 - c);
                snake.push(r * boardSize + col);
            }
        }
        snake.reverse();
    } else if(boardSize!==5){
        snake = [center, center - 1, center - 2];
    }
        else if(boardSize===5){
        snake = [center];
    }

    direction = 1;
    nextDirection = 1;
    score = 0;
    applesEaten = 0;
    scoreElement.textContent = score;
    isGameRunning = true;
    isPaused = false;
    gameModeSelect.disabled = true;
    difficultySelect.disabled = true;
    boardSizeSelect.disabled = true;
    startBtn.textContent = 'השהה ⏸️';
    endtBtn.disabled=false;
    startBtn.classList.add('nav-active-border');
    endtBtn.classList.add('nav-active-border');

    // Clear the board and draw the initial state.
    cells.forEach(c => c.className = 'cell');
    drawSnake();
    spawnApple();

    obstacles = [];
    if (gameModeSelect.value === '3'||gameModeSelect.value ==='4') {
        spawnObstacles(8); // Generate 8 obstacles on the board.
    }

    // Start movement timer according to the selected difficulty.
    const speed = parseInt(difficultySelect.value);
    gameInterval = setInterval(moveSnake, speed);

    

}

/**
 * Draws the snake in the DOM cells.
 */
function drawSnake() {
    cells.forEach(c => c.classList.remove('snake', 'snake-head'));
    snake.forEach((index, i) => {
        if (cells[index]) {
            cells[index].classList.add(i === 0 ? 'snake-head' : 'snake');
        }
    });
}

/**
 * Places the apple at a random position based on the board state and game mode.
 */
function spawnApple() {
    cells[appleIndex]?.classList.remove('apple');
    
    const totalFreeSpace = (boardSize * boardSize) - obstacles.length;
    const isBoardFull = snake.length >= totalFreeSpace;

    if (isBoardFull) {
        if (gameModeSelect.value === '6') {
            // Only in mode 6: place an apple on the snake when the board is full.
            do {
                appleIndex = Math.floor(Math.random() * (boardSize * boardSize));
            } while (appleIndex === snake[0]);
        } else {
            // In every other mode: the board is full, so end the game with a win.
            return endGame();
        }
    } else {
        // Free space remains: place the apple only in an empty cell.
        do {
            appleIndex = Math.floor(Math.random() * (boardSize * boardSize));
        } while (snake.includes(appleIndex) || obstacles.includes(appleIndex));
    }

    cells[appleIndex].classList.add('apple');
}


/**
 * Randomly places 2-cell obstacles horizontally or vertically.
 * @param {number} plankCount - Number of planks to place.
 */
function spawnObstacles(plankCount) {
    let created = 0;
    let attempts = 0;

    
   const midRowStart = Math.floor(boardSize / 2) * boardSize;
// Helper function that checks whether a cell is safe and available for placement.
    const isCellSafe = (idx) => {
        return idx >= 0 &&
               idx < boardSize * boardSize &&
               !snake.includes(idx) &&
               idx !== appleIndex &&
               !obstacles.includes(idx) &&
               (idx < midRowStart || idx > midRowStart + boardSize);
    };

    while (created < plankCount && attempts < 200) {
        attempts++;
        const pos1 = Math.floor(Math.random() * (boardSize * boardSize));
        const isHorizontal = Math.random() < 0.5; // 50% horizontal, 50% vertical.

        if (isHorizontal) {
            // Ensure the first cell is not at the right edge of the row.
            if (pos1 % boardSize === boardSize - 1) continue;
            const pos2 = pos1 + 1;

            if (isCellSafe(pos1) && isCellSafe(pos2)) {
                obstacles.push(pos1, pos2);
                cells[pos1].classList.add('obstacle', 'plank-h-left');
                cells[pos2].classList.add('obstacle', 'plank-h-right');
                created++;
            }
        } else {
            // Vertical plank: the first cell and the cell below it (+20).
            const pos2 = pos1 + boardSize;

            if (isCellSafe(pos1) && isCellSafe(pos2)) {
                obstacles.push(pos1, pos2);
                cells[pos1].classList.add('obstacle', 'plank-v-top');
                cells[pos2].classList.add('obstacle', 'plank-v-bottom');
                created++;
            }
        }
    }
}



/**
 * Moves the snake by one step and checks for collisions.
 */
/**
 * Performs one movement step and updates the board state.
 */
function moveSnake() {
    direction = nextDirection;
    const head = snake[0];
    let newHead = head + direction;
    const mode = gameModeSelect.value;

    // Check position relative to the walls.
    const atTop = direction === -boardSize && head < boardSize;
    const atBottom = direction === boardSize && head >= boardSize * (boardSize - 1);
    const atRight = direction === 1 && head % boardSize === boardSize - 1;
    const atLeft = direction === -1 && head % boardSize === 0;

    if (mode === '1' || mode === '3') {
        if (atTop || atBottom || atRight || atLeft) {
            return endGame();
        }
    } else if (mode === '2' || mode === '4' || mode === '5' || mode === '6') {
        if (atRight) newHead = head - (boardSize - 1);
        else if (atLeft) newHead = head + (boardSize - 1);
        else if (atTop) newHead = head + boardSize * (boardSize - 1);
        else if (atBottom) newHead = head - boardSize * (boardSize - 1);
    }

    // Check for collision with an obstacle or the snake's body.
    const hitSelf = snake.includes(newHead) && mode !== '5' && mode !== '6';
    const hitObstacle = obstacles.includes(newHead);

    if (hitSelf || hitObstacle) {
        return endGame();
    }

    snake.unshift(newHead);

    // Check whether the snake ate an apple.
    if (newHead === appleIndex) {
        applesEaten++;
        applesElement.textContent = applesEaten;
        const multiplier = parseInt(difficultySelect.selectedOptions[0].dataset.mult);
        
// Add score.
        if (mode !== '5'&&mode !== '6') {
            score += multiplier;
            scoreElement.textContent = score;
        }

        if (mode === '6') {
            snake.pop();
            snake.pop();

            if (snake.length <= 1) {
                drawSnake();
                return winReverseSnake();
            }
        }
        spawnApple();
    } else {
        snake.pop();
    }

    drawSnake();
}

/**
 * Ends the game and saves the score to the user's history.
 */
function endGame() {
    isGameRunning = false;
    clearInterval(gameInterval);
    
    finalScoreText.textContent = `צברת ${score} נקודות (${applesEaten} תפוחים)!`;
    gameOverBox.classList.remove('hidden');

    // Save to LocalStorage through the shared data module.
    if (applesEaten ) {
        recordGameActivity('סנייק', score, ` ${applesEaten} תפוחים`);
    }

    difficultySelect.disabled = false;
    gameModeSelect.disabled = false;
    boardSizeSelect.disabled = false;
    endtBtn.disabled = true;
    isGameRunning = false;
    isPaused = false;
    startBtn.textContent = 'התחל משחק ▶️';
    startBtn.classList.remove('nav-active-border');
    endtBtn.classList.remove('nav-active-border');


}

// Listen for arrow keys and prevent page scrolling during gameplay.
document.addEventListener('keydown', (e) => {
    if (!isGameRunning|| isPaused) return;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key === 'ArrowRight' && direction !== -1) nextDirection = 1;
    else if (e.key === 'ArrowLeft' && direction !== 1) nextDirection = -1;
    else if (e.key === 'ArrowUp' && direction !== boardSize) nextDirection = -boardSize;
    else if (e.key === 'ArrowDown' && direction !== -boardSize) nextDirection = boardSize;
});


startBtn.addEventListener('click', () => {
    if (!isGameRunning) {
        // State 1: the game has not started yet -> start a new game.
        startGame();
    } else if (!isPaused) {
        // State 2: the game is running -> pause the timer.
        isPaused = true;
        clearInterval(gameInterval);
        startBtn.textContent = 'המשך ▶️';
    } else {
        // State 3: the game is paused -> continue from the same point.
        isPaused = false;
        const speed = parseInt(difficultySelect.value);
        gameInterval = setInterval(moveSnake, speed);
        startBtn.textContent = 'השהה ⏸️';
    }
});

endtBtn.addEventListener('click',() => {
    if (isGameRunning)
        endGame()
});


boardSizeSelect.addEventListener('change', () => {
    boardSize = parseInt(boardSizeSelect.value);
    boardElement.style.setProperty('--board-size', boardSize);
    createBoard();
});


/**
 * Ends in victory for Reverse Snake mode when the snake shrinks to one segment.
 */
function winReverseSnake() {
    isGameRunning = false;
    isPaused = false;
    clearInterval(gameInterval);

    finalScoreText.textContent = `אלוף! כיווצת את הנחש עד הסוף ושיחקת לשם שמיים 🏆`;
    gameOverBox.classList.remove('hidden');

    recordGameActivity('סנייק', score, `${applesEaten} תפוחים`);

    difficultySelect.disabled = false;
    gameModeSelect.disabled = false;
    boardSizeSelect.disabled = false;
    endtBtn.disabled = true;
    startBtn.textContent = 'התחל משחק ▶️';
    startBtn.classList.remove('nav-active-border');
    endtBtn.classList.remove('nav-active-border');
}


// Build the board when the page loads.
createBoard();