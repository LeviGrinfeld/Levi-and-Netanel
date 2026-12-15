/**
 * קובץ ניהול סשן ועוגיות (Session & Cookies)
 * אחראי על יצירת חיבור, בדיקת תפוגת תוקף וניתוק משתמשים.
 */

const SESSION_KEY = 'arcade_active_session';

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
