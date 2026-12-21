/**
 * Session and cookie management module.
 * Handles login creation, expiration checks, and logout.
 */

const SESSION_KEY = 'arcade_active_session';

/**
 * Creates a session cookie with an expiration time for a successfully logged-in user.
 * @param {string} username - User name.
 * @param {number} minutesToExpire - Expiration time in minutes (default: 30).
 */
function createSession(username, minutesToExpire = 30) {
    const now = new Date();
    const expirationTime = now.getTime() + (minutesToExpire * 60 * 1000);
    
    const sessionData = {
        username: username,
        expiresAt: expirationTime
    };
    
    // Save to both LocalStorage and document.cookie.
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
    document.cookie = `userSession=${username}; expires=${new Date(expirationTime).toUTCString()}; path=/`;
}

/**
 * Checks whether a logged-in user has a valid session.
 * @returns {Object|null} Full user object if logged in, otherwise null.
 */
function getCurrentUser() {
    const sessionStr = localStorage.getItem(SESSION_KEY);
    if (!sessionStr) return null;

    const session = JSON.parse(sessionStr);
    const now = new Date().getTime();

    // Check whether the session has expired.
    if (now > session.expiresAt) {
        logoutUser();
        return null;
    }

    const users = getAllUsers();
    return users.find(u => u.username === session.username) || null;
}

/**
 * Logs out the user and removes the session and cookie.
 */
function logoutUser() {
    localStorage.removeItem(SESSION_KEY);
    document.cookie = "userSession=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
}

// חסימת כניסה דרך כפתור "חזור" בדפדפן לאחר התנתקות
setInterval(() => {
    const path = window.location.pathname;
    // GitHub Pages serves the login page at ".../Levi-and-Netanel/" too,
    // without "index.html" in the URL, so a trailing slash is also login.
    const isLoginPage = path.endsWith('/') || path.endsWith('index.html');
    if (!isLoginPage && !getCurrentUser()) {
        window.location.replace('../index.html');
    }
}, 30);


