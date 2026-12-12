/**
 * ניהול תהליכי הרשמה, התחברות, בדיקת תקינות וחסימת משתמשים
 */

// הפניה אוטומטית ללובי אם המשתמש כבר מחובר וה-Cookie בתוקף
if (getCurrentUser()) {
    window.location.href = 'html/lobby.html';
}

const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const messageBox = document.getElementById('auth-message');

/**
 * הצגת הודעת שגיאה או הצלחה למשתמש
 */
function showMessage(text, isError = true) {
    messageBox.textContent = text;
    messageBox.className = `message-box ${isError ? 'error' : 'success'}`;
}

// מעבר בין לשונית התחברות להרשמה
tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active');
    tabRegister.classList.remove('active');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    messageBox.classList.add('hidden');
});

tabRegister.addEventListener('click', () => {
    tabRegister.classList.add('active');
    tabLogin.classList.remove('active');
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    messageBox.classList.add('hidden');
});

// טיפול בהרשמת משתמש חדש
registerForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const fullName = document.getElementById('reg-fullname').value.trim();
    const username = document.getElementById('reg-username').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirm = document.getElementById('reg-confirm').value;

    if (password !== confirm) {
        return showMessage('הסיסמאות אינן תואמות.');
    }

    const users = getAllUsers();
    if (users.some(u => u.username === username)) {
        return showMessage('שם המשתמש כבר תפוס, בחר שם אחר.');
    }

    // יצירת אובייקט משתמש חדש
    const newUser = {
        fullName,
        username,
        email,
        password,
        failedAttempts: 0,
        isBlocked: false,
        totalScore: 0,
        lastLogin: new Date().toLocaleString('he-IL'),
        history: []
    };

    users.push(newUser);
    saveAllUsers(users);

    showMessage('ההרשמה הצליחה! מתחבר למערכת...', false);
    createSession(username, 30);
    setTimeout(() => {
        window.location.href = 'html/lobby.html';
    }, 1000);
});

// טיפול בהתחברות משתמש קיים כולל מנגנון חסימה
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;

    const users = getAllUsers();
    const userIndex = users.findIndex(u => u.username === username);

    if (userIndex === -1) {
        return showMessage('שם משתמש או סיסמה שגויים.');
    }

    const user = users[userIndex];

    // בדיקה האם המשתמש חסום
    if (user.isBlocked) {
        return showMessage('החשבון נחסם עקב 3 ניסיונות כניסה שגויים.');
    }

    // בדיקת סיסמה
    if (user.password !== password) {
        user.failedAttempts = (user.failedAttempts || 0) + 1;
        
        if (user.failedAttempts >= 3) {
            user.isBlocked = true;
            saveAllUsers(users);
            return showMessage('הזנת סיסמה שגויה 3 פעמים. החשבון נחסם!');
        }

        saveAllUsers(users);
        return showMessage(`סיסמה שגויה. נותרו לך עוד ${3 - user.failedAttempts} ניסיונות.`);
    }

    // התחברות מוצלחת - איפוס ניסיונות שגויים ועדכון זמן כניסה
    user.failedAttempts = 0;
    user.lastLogin = new Date().toLocaleString('he-IL');
    saveAllUsers(users);

    createSession(username, 30);
    window.location.href = 'html/lobby.html';
});
