/**
 * קובץ ניהול נתונים מרכזי (LocalStorage)
 * אחראי על שמירה ושליפה של רשימת המשתמשים, שיאים אישיים והיסטוריית משחקים.
 */

const USERS_KEY = 'arcade_users';

/**
 * שליפת רשימת כל המשתמשים הרשומים מה-LocalStorage
 * @returns {Array} מערך של אובייקטי משתמשים
 */
function getAllUsers() {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
}

/**
 * שמירת מערך המשתמשים המעודכן ב-LocalStorage
 * @param {Array} usersArray 
 */
function saveAllUsers(usersArray) {
    localStorage.setItem(USERS_KEY, JSON.stringify(usersArray));
}

/**
 * שמירת שיא אישי נפרד לכל משחק והיסטוריית פעילות עבור המשתמש המחובר
 * @param {string} gameName - שם המשחק ('סנייק' או '4 בשורה')
 * @param {number} score - הניקוד שהושג במשחק הנוכחי
 * @param {string} resultText - תיאור קצר של התוצאה
 */
function recordGameActivity(gameName, score, resultText) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;

    const users = getAllUsers();
    const userIndex = users.findIndex(u => u.username === currentUser.username);
    
    if (userIndex !== -1) {
        // עדכון שיא לסנייק וספירת ניצחונות ל-4 בשורה
        if (gameName === 'סנייק') {
            const currentSnakeHigh = users[userIndex].snakeHighScore || 0;
            users[userIndex].snakeHighScore = Math.max(currentSnakeHigh, score);
        } else if (gameName === '4 בשורה' && score >= 100) {
            users[userIndex].connect4Wins = (users[userIndex].connect4Wins || 0) + 1;
        }
        
        // הוספה להיסטוריית פעילויות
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
