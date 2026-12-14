/**
 * קובץ ניהול נתונים מרכזי (LocalStorage & Session)
 * משמש כחוזה משותף בין כל עמודי האתר למניעת כפילויות והתנגשויות.
 */

const USERS_KEY = 'arcade_users';
const SESSION_KEY = 'arcade_active_session';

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
 * יצירת "Cookie" (סשן עם זמן תפוגה) למשתמש שהתחבר בהצלחה
 * @param {string} username - שם המשתמש
 * @param {number} minutesToExpire - זמן תפוגה בדקות (ברירת מחדל: 30 דקות)
 */
function createSession(username, minutesToExpire = 30) {
    const now = new Date();
    const expirationTime = now.getTime() + (minutesToExpire * 60 * 1000);
    
    const sessionData = {
        username: username,
        expiresAt: expirationTime
    };
    
    // שמירה גם ב-LocalStorage וגם ב-document.cookie לעמידה מלאה בדרישות
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    document.cookie = `userSession=${username}; expires=${new Date(expirationTime).toUTCString()}; path=/`;
}

/**
 * בדיקה האם קיים משתמש מחובר שהסשן שלו עדיין בתוקף
 * @returns {Object|null} אובייקט המשתמש המלא אם מחובר, או null אם פג תוקף/לא מחובר
 */
function getCurrentUser() {
    const sessionStr = localStorage.getItem(SESSION_KEY);
    if (!sessionStr) return null;

    const session = JSON.parse(sessionStr);
    const now = new Date().getTime();

    // בדיקת תפוגת תוקף
    if (now > session.expiresAt) {
        logoutUser();
        return null;
    }

    const users = getAllUsers();
    return users.find(u => u.username === session.username) || null;
}

/**
 * ניתוק משתמש ומחיקת הסשן וה-Cookie
 */
function logoutUser() {
    localStorage.removeItem(SESSION_KEY);
    document.cookie = "userSession=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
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


