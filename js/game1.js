/**
 * משחק סנייק (Snake) מבוסס מניפולציית DOM ללא Canvas
 * כולל רמות קושי שונות, תנועה מבוססת טיימר ושמירת ניקוד ל-LocalStorage
 */

// הגנה: וידוא שהמשתמש מחובר
if (!getCurrentUser()) {
    window.location.href = '../index.html';
}

const BOARD_SIZE = 20;
const boardElement = document.getElementById('game-board');
const scoreElement = document.getElementById('current-score');
const difficultySelect = document.getElementById('difficulty');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const gameOverBox = document.getElementById('game-over-box');
const finalScoreText = document.getElementById('final-score-text');

let cells = [];
let snake = [];
let appleIndex = 0;
let direction = 1; // 1: ימין, -1: שמאל, -20: למעלה, 20: למטה
let nextDirection = 1;
let score = 0;
let applesEaten = 0;
let gameInterval = null;
let isGameRunning = false;

/**
 * יצירת תאי הלוח ב-DOM
 */
function createBoard() {
    boardElement.innerHTML = '';
    cells = [];
    for (let i = 0; i < BOARD_SIZE * BOARD_SIZE; i++) {
        const cell = document.createElement('div');
        cell.classList.add('cell');
        boardElement.appendChild(cell);
        cells.push(cell);
    }
}

/**
 * אתחול והתחלת משחק חדש
 */
function startGame() {
    clearInterval(gameInterval);
    gameOverBox.classList.add('hidden');
    
    // איפוס משתנים
    snake =snake = [210, 209, 208]; // מיקום התחלתי במרכז הלוח
    direction = 1;
    nextDirection = 1;
    score = 0;
    applesEaten = 0;
    scoreElement.textContent = score;
    isGameRunning = true;

    // ניקוי הלוח וציור ראשוני
    cells.forEach(c => c.className = 'cell');
    drawSnake();
    spawnApple();

    // הפעלת טיימר התנועה לפי רמת הקושי שנבחרה
    const speed = parseInt(difficultySelect.value);
    gameInterval = setInterval(moveSnake, speed);
}

/**
 * ציור הנחש על תאי ה-DOM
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
 * הגרלת מיקום חדש לתפוח שאינו על גוף הנחש
 */
function spawnApple() {
    cells[appleIndex]?.classList.remove('apple');
    do {
        appleIndex = Math.floor(Math.random() * (BOARD_SIZE * BOARD_SIZE));
    } while (snake.includes(appleIndex));
    
    cells[appleIndex].classList.add('apple');
}

/**
 * צעד תנועה בודד של הנחש ובדיקת התנגשויות
 */
function moveSnake() {
    direction = nextDirection;
    const head = snake[0];
    const newHead = head + direction;

    // בדיקת פגיעה בקירות (למעלה, למטה, ימין, שמאל)
    const hitTop = direction === -BOARD_SIZE && head < BOARD_SIZE;
    const hitBottom = direction === BOARD_SIZE && head >= BOARD_SIZE * (BOARD_SIZE - 1);
    const hitRight = direction === 1 && head % BOARD_SIZE === BOARD_SIZE - 1;
    const hitLeft = direction === -1 && head % BOARD_SIZE === 0;
    const hitSelf = snake.includes(newHead);

    if (hitTop || hitBottom || hitRight || hitLeft || hitSelf) {
        return endGame();
    }

    snake.unshift(newHead);

    // בדיקת אכילת תפוח
    if (newHead === appleIndex) {
        applesEaten++;
        const multiplier = parseInt(difficultySelect.selectedOptions[0].dataset.mult);
        score += 10 * multiplier;
        scoreElement.textContent = score;
        spawnApple();
    } else {
        snake.pop();
    }

    drawSnake();
}

/**
 * סיום המשחק ושמירת הניקוד בהיסטוריית המשתמש
 */
function endGame() {
    isGameRunning = false;
    clearInterval(gameInterval);
    
    finalScoreText.textContent = `צברת ${score} נקודות (אכלת ${applesEaten} תפוחים)!`;
    gameOverBox.classList.remove('hidden');

    // שמירה ב-LocalStorage דרך קובץ התשתית
    if (score > 0) {
        recordGameActivity('סנייק', score, `אכל ${applesEaten} תפוחים`);
    }
}

// האזנה למקשי החצים (ומונע גלילה של הדף בזמן משחק)
document.addEventListener('keydown', (e) => {
    if (!isGameRunning) return;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key === 'ArrowRight' && direction !== -1) nextDirection = 1;
    else if (e.key === 'ArrowLeft' && direction !== 1) nextDirection = -1;
    else if (e.key === 'ArrowUp' && direction !== BOARD_SIZE) nextDirection = -BOARD_SIZE;
    else if (e.key === 'ArrowDown' && direction !== -BOARD_SIZE) nextDirection = BOARD_SIZE;
});

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', startGame);

// בניית הלוח בטעינת העמוד
createBoard();
