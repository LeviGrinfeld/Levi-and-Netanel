
/**
 * @file state.js
 * @description Manages shared game state variables and
 * DOM element references for the Snake game.
 */


// ==========================================
// DOM Elements
// ==========================================

/**
 * The container element of the game board.
 * @type {HTMLDivElement}
 */
const boardElement = document.getElementById('game-board');

/**
 * Displays the player's current score.
 * @type {HTMLSpanElement}
 */
const scoreElement = document.getElementById('current-score');

/**
 * Allows the player to select the difficulty level.
 * Determines movement speed and score multiplier.
 * @type {HTMLSelectElement}
 */
const difficultySelect = document.getElementById('difficulty');

/**
 * Button used to start, pause, or resume the game.
 * @type {HTMLButtonElement}
 */
const startBtn = document.getElementById('start-btn');

/**
 * Button used to manually end the current game.
 * @type {HTMLButtonElement}
 */
const endtBtn = document.getElementById('end-btn');

/**
 * Container displayed when the game ends.
 * @type {HTMLDivElement}
 */
const gameOverBox = document.getElementById('game-over-box');

/**
 * Displays the final score or victory message.
 * @type {HTMLParagraphElement}
 */
const finalScoreText = document.getElementById('final-score-text');

/**
 * Displays the number of apples eaten during the game.
 * @type {HTMLSpanElement}
 */
const applesElement = document.getElementById('apples-count');

/**
 * Allows the player to select the size of the game board.
 * @type {HTMLSelectElement}
 */
const boardSizeSelect = document.getElementById('board-size');

/**
 * Allows the player to select the game mode.
 * @type {HTMLSelectElement}
 */
const gameModeSelect = document.getElementById('game-mode');


// ==========================================
// Game State Variables
// ==========================================

/**
 * Number of rows and columns in the square game board.
 * The total number of cells is boardSize * boardSize.
 * @type {number}
 */
let boardSize = 20;

/**
 * Indicates whether the game is currently paused.
 * @type {boolean}
 */
let isPaused = false;

/**
 * Stores the board indices occupied by obstacles.
 * @type {number[]}
 */
let obstacles = [];

/**
 * Stores references to all DOM cells on the game board.
 * Each array index represents a position on the board.
 * @type {HTMLDivElement[]}
 */
let cells = [];

/**
 * Stores the board indices occupied by the snake.
 * The first element represents the snake's head,
 * and the last element represents its tail.
 * @type {number[]}
 */
let snake = [];

/**
 * Represents the current position of the apple.
 * A value of -1 indicates that no apple is on the board.
 * @type {number}
 */
let appleIndex = 0;

/**
 * Represents the current movement direction of the snake.
 *
 *  1          - Right
 * -1          - Left
 *  boardSize  - Down
 * -boardSize  - Up
 *
 * @type {number}
 */
let direction = 1;

/**
 * Stores the requested movement direction.
 * Applied during the next movement step.
 * Updated by keyboard input or the automatic bot.
 * @type {number}
 */
let nextDirection = 1;

/**
 * Stores the player's current score.
 * Updated when an apple is eaten in competitive modes.
 * @type {number}
 */
let score = 0;

/**
 * Stores the total number of apples eaten
 * during the current game.
 * @type {number}
 */
let applesEaten = 0;

/**
 * Stores the interval ID responsible for
 * the snake's automatic movement.
 * @type {number|null}
 */
let gameInterval = null;

/**
 * Indicates whether a game is currently active,
 * including when it is paused.
 * @type {boolean}
 */
let isGameRunning = false;