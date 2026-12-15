/**
 * Central data management module (LocalStorage).
 * Handles saving/loading users, personal records, and game history.
 */

const USERS_KEY = 'arcade_users';

/**
 * Retrieves all registered users from LocalStorage.
 * @returns {Array} Array of user objects.
 */
function getAllUsers() {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
}

/**
 * Saves the updated user array to LocalStorage.
 * @param {Array} usersArray
 */
function saveAllUsers(usersArray) {
    localStorage.setItem(USERS_KEY, JSON.stringify(usersArray));
}

/**
 * Saves a separate personal record per game and activity history for the logged-in user.
 * @param {string} gameName - Game name ('Snake' or 'Connect 4').
 * @param {number} score - Score achieved in the current game.
 * @param {string} resultText - Short description of the result.
 */
function recordGameActivity(gameName, score, resultText) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const users = getAllUsers();
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    
    if (userIndex !== -1) {
        // Update the Snake high score and Connect 4 win count.
        if (gameName === 'סנייק') {
            const currentSnakeHigh = users[userIndex].snakeHighScore || 0;
            users[userIndex].snakeHighScore = Math.max(currentSnakeHigh, score);
        } else if (gameName === '4 בשורה' && score >= 100) {
            users[userIndex].connect4Wins = (users[userIndex].connect4Wins || 0) + 1;
        }
        
        // Add the activity to the user's history.
        if (!users[userIndex].history) {
            users[userIndex].history = [];
        }
        
        users[userIndex].history.unshift({
            game: gameName,
            score: score,
            result: resultText,
            date: new Date().toLocaleString('he-IL')
        });

        saveAllUsers(users);
    }
}
