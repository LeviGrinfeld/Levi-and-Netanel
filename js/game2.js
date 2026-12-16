/**
 * DOM-based Connect 4 game with matrix logic.
 * Supports play against AI or two players, win detection in all directions, and score saving.
 */

if (!getCurrentUser()) {
    window.location.href = '../index.html';
}

const ROWS = 6;
const COLS = 7;
const boardEl = document.getElementById('connect4-board');
const turnIndicator = document.getElementById('turn-indicator');
const modeSelect = document.getElementById('game-mode');
const winnerBanner = document.getElementById('winner-banner');
const winnerText = document.getElementById('winner-text');

let grid = []; // 0 = empty, 1 = red, 2 = yellow
let currentPlayer = 1;
let gameActive = true;

/**
 * Initializes the board and two-dimensional grid.
 */
function initGame() {
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
    currentPlayer = 1;
    gameActive = true;
    winnerBanner.classList.add('hidden');
    updateTurnText();
    renderBoard();
}

/**
 * Creates board cells in the DOM and attaches column click handlers.
 */
function renderBoard() {
    boardEl.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const slot = document.createElement('div');
            slot.classList.add('slot');
            slot.dataset.row = r;
            slot.dataset.col = c;
            
            if (grid[r][c] === 1) slot.classList.add('player1');
            if (grid[r][c] === 2) slot.classList.add('player2');

            slot.addEventListener('click', () => handleColumnClick(c));
            boardEl.appendChild(slot);
        }
    }
}

/**
 * Handles column selection and drops a piece into the lowest empty position.
 */
function handleColumnClick(col) {
    if (!gameActive) return;
    if (modeSelect.value === 'ai' && currentPlayer === 2) return; // Prevent clicks during the AI turn.

    if (dropPiece(col, currentPlayer)) {
        if (checkEndConditions()) return;

        // Switch turns.
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updateTurnText();

        // If playing against the computer, start the AI turn.
        if (modeSelect.value === 'ai' && currentPlayer === 2 && gameActive) {
            setTimeout(makeAIMove, 450);
        }
    }
}

/**
 * Inserts a piece into a column and updates the DOM.
 */
function dropPiece(col, player) {
    for (let r = ROWS - 1; r >= 0; r--) {
        if (grid[r][col] === 0) {
            grid[r][col] = player;
            const slot = boardEl.querySelector(`.slot[data-row="${r}"][data-col="${col}"]`);
            slot.classList.add(player === 1 ? 'player1' : 'player2');
            return true;
        }
    }
    return false; // Column is full.
}

/**
 * Performs a basic computer move, searching for an available column with a center preference.
 */
function makeAIMove() {
    if (!gameActive) return;
    const availableCols = [];
    for (let c = 0; c < COLS; c++) {
        if (grid[0][c] === 0) availableCols.push(c);
    }

    if (availableCols.length > 0) {
        const chosenCol = availableCols[Math.floor(Math.random() * availableCols.length)];
        dropPiece(chosenCol, 2);
        if (!checkEndConditions()) {
            currentPlayer = 1;
            updateTurnText();
        }
    }
}

/**
 * Checks for a win in horizontal, vertical, or diagonal directions, or for a draw.
 */
function checkEndConditions() {
    const winCells = findWinningCells(currentPlayer);
    if (winCells) {
        gameActive = false;
        highlightWin(winCells);
        
        const isAI = modeSelect.value === 'ai';
        let message = '';
        if (currentPlayer === 1) {
            message = isAI ? 'ניצחת את המחשב! 🎉 (+100 נקודות)' : 'שחקן אדום ניצח! 🔴';
            if(isAI)
                recordGameActivity('4 בשורה', 100,'ניצחון על המחשב');
        } else {
            message = isAI ? 'המחשב ניצח הפעם 🤖' : 'שחקן צהוב ניצח! 🟡';
        }

        winnerText.textContent = message;
        winnerBanner.classList.remove('hidden');
        return true;
    }

    // Check for a draw (the board is full).
    if (grid[0].every(cell => cell !== 0)) {
        gameActive = false;
        winnerText.textContent = 'תיקו! הלוח מלא 🤝 (+25 נקודות)';
        recordGameActivity('4 בשורה', 25, 'תיקו');
        winnerBanner.classList.remove('hidden');
        return true;
    }

    return false;
}

/**
 * Finds a winning four-in-a-row sequence and returns its coordinates.
 */
function findWinningCells(player) {
    const directions = [
        { dr: 0, dc: 1 },  // Horizontal
        { dr: 1, dc: 0 },  // Vertical
        { dr: 1, dc: 1 },  // Descending diagonal
        { dr: 1, dc: -1 }  // Ascending diagonal
    ];

    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            if (grid[r][c] !== player) continue;

            for (const dir of directions) {
                const cells = [];
                for (let step = 0; step < 4; step++) {
                    const nr = r + dir.dr * step;
                    const nc = c + dir.dc * step;
                    if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS && grid[nr][nc] === player) {
                        cells.push({ r: nr, c: nc });
                    } else {
                        break;
                    }
                }
                if (cells.length === 4) return cells;
            }
        }
    }
    return null;
}


/**
 * Highlights the cells that make up the winning sequence.
 * @param {Array<{r: number, c: number}>} cells - Winning sequence coordinates.
 */
function highlightWin(cells) {
    cells.forEach(cell => {
        const slot = boardEl.querySelector(`.slot[data-row="${cell.r}"][data-col="${cell.c}"]`);
        slot.classList.add('win-highlight');
    });
}

/**
 * Updates the text that shows whose turn it is.
 */
function updateTurnText() {
    if (currentPlayer === 1) {
        turnIndicator.textContent = 'תור: שחקן אדום 🔴';
    } else {
        turnIndicator.textContent = modeSelect.value === 'ai' ? 'תור: המחשב חושב... 🟡' : 'תור: שחקן צהוב 🟡';
    }
}

document.getElementById('reset-btn').addEventListener('click', initGame);
document.getElementById('play-again-btn').addEventListener('click', initGame);
modeSelect.addEventListener('change', initGame);

initGame();
