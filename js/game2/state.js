/**
 * @file state.js
 * @description Holds shared constants, DOM element references,
 * and game state variables for the Connect 4 game.
 */


// ==========================================
// Board Constants
// ==========================================

/**
 * Number of rows on the game board.
 * @constant {number}
 */
const ROWS = 6;

/**
 * Number of columns on the game board.
 * @constant {number}
 */
const COLS = 7;


// ==========================================
// DOM Elements
// ==========================================

/**
 * Container element of the Connect 4 board.
 * @type {HTMLDivElement}
 */
const boardEl = document.getElementById('connect4-board');

/**
 * Displays the current player's turn.
 * @type {HTMLSpanElement}
 */
const turnIndicator = document.getElementById('turn-indicator');

/**
 * Allows the user to select the game mode:
 * AI opponent or local two-player mode.
 * @type {HTMLSelectElement}
 */
const modeSelect = document.getElementById('game-mode');

/**
 * Container displayed when the game ends
 * with a victory or a draw.
 * @type {HTMLDivElement}
 */
const winnerBanner = document.getElementById('winner-banner');

/**
 * Displays the final game result.
 * @type {HTMLHeadingElement}
 */
const winnerText = document.getElementById('winner-text');


// ==========================================
// Game State Variables
// ==========================================

/**
 * Two-dimensional matrix representing the game board.
 *
 * 0 - Empty cell
 * 1 - Red player's piece
 * 2 - Yellow player's piece
 *
 * @type {number[][]}
 */
let grid = [];

/**
 * Represents the player whose turn is currently active.
 *
 * 1 - Red player
 * 2 - Yellow player or AI opponent
 *
 * @type {number}
 */
let currentPlayer = 1;

/**
 * Indicates whether the game is currently active.
 * Becomes false when a player wins or the game ends
 * in a draw.
 * @type {boolean}
 */
let gameActive = true;

const difficultySelect = document.getElementById('difficulty');