/**
 * משחק 4 בשורה (Connect 4) מבוסס לוגיקת מטריצה ומניפולציית DOM
 * תומך במשחק נגד המחשב או 2 שחקנים, כולל זיהוי ניצחון בכל הכיוונים ושמירת ניקוד.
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

let grid = []; // 0 = ריק, 1 = אדום, 2 = צהוב
let currentPlayer = 1;
let gameActive = true;

/**
 * אתחול הלוח והמערך הדו-ממדי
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
 * יצירת תאי הלוח ב-DOM וחיבור אירועי לחיצה לעמודות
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
 * טיפול בבחירת עמודה והפלת דיסקית למקום הפנוי הנמוך ביותר
 */
function handleColumnClick(col) {
    if (!gameActive) return;
    if (modeSelect.value === 'ai' && currentPlayer === 2) return; // מונע לחיצה בזמן תור המחשב

    if (dropPiece(col, currentPlayer)) {
        if (checkEndConditions()) return;

        // החלפת תור
        currentPlayer = currentPlayer === 1 ? 2 : 1;
        updateTurnText();

        // אם משחקים נגד המחשב ותורו הגיע
        if (modeSelect.value === 'ai' && currentPlayer === 2 && gameActive) {
            setTimeout(makeAIMove, 450);
        }
    }
}

/**
 * הכנסת דיסקית לעמודה ועדכון ה-DOM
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
    return false; // העמודה מלאה
}

/**
 * מהלך בסיסי של המחשב (מחפש עמודה פנויה, עם העדפה למרכז)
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
 * בדיקת ניצחון (אופקי, אנכי ואלכסונים) או תיקו
 */
function checkEndConditions() {
    const winCells = findWinningCells(currentPlayer);
    if (winCells) {
        gameActive = false;
        highlightWin(winCells);
        
        const isAI = modeSelect.value === 'ai';
        let message = '';
        if (currentPlayer === 1) {
            message = isAI ? 'ניצחת את המחשב! 🎉 (+100 נקודות)' : 'שחקן אדום ניצח! 🔴 (+100 נקודות)';
            recordGameActivity('4 בשורה', 100, isAI ? 'ניצחון על המחשב' : 'ניצחון אדום');
        } else {
            message = isAI ? 'המחשב ניצח הפעם 🤖' : 'שחקן צהוב ניצח! 🟡 (+50 נקודות)';
            if (!isAI) recordGameActivity('4 בשורה', 50, 'ניצחון צהוב');
        }

        winnerText.textContent = message;
        winnerBanner.classList.remove('hidden');
        return true;
    }

    // בדיקת תיקו (לוח מלא)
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
 * אלגוריתם חיפוש רביעייה מנצחת והחזרת הקואורדינטות שלה
 */
function findWinningCells(player) {
    const directions = [
        { dr: 0, dc: 1 },  // אופקי
        { dr: 1, dc: 0 },  // אנכי
        { dr: 1, dc: 1 },  // אלכסון יורד
        { dr: 1, dc: -1 }  // אלכסון עולה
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


function highlightWin(cells) {
    cells.forEach(cell => {
        const slot = boardEl.querySelector(`.slot[data-row="${cell.r}"][data-col="${cell.c}"]`);
        slot.classList.add('win-highlight');
    });
}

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
