/**
 * Handles registration, login, validation, and account blocking.
 */

// Redirect to the lobby if the user is already logged in with a valid cookie.
if (getCurrentUser()) {
    window.location.href = 'html/lobby.html';
}

const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const messageBox = document.getElementById('auth-message');

/**
 * Displays an error or success message to the user.
 */
function showMessage(text, isError = true) {
    messageBox.textContent = text;
    messageBox.className = `message-box ${isError ? 'error' : 'success'}`;
}

// Switch between the login and registration tabs.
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

// Handle new user registration.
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

    // Create a new user object.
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

// Handle login for an existing user, including the blocking mechanism.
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

    // Check whether the account is blocked.
    if (user.isBlocked) {
        return showMessage('החשבון נחסם עקב 3 ניסיונות כניסה שגויים.');
    }

    // Validate the password.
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

    // Successful login - reset failed attempts and update the login time.
    user.failedAttempts = 0;
    user.lastLogin = new Date().toLocaleString('he-IL');
    saveAllUsers(users);

    createSession(username, 30);
    window.location.href = 'html/lobby.html';
});

// חסימת כפתור "חזור" של הדפדפן מדף הכניסה לאחר התנתקות
if (!getCurrentUser()) {
    history.pushState(null, null, location.href);
    window.addEventListener('popstate', () => {
        if (!getCurrentUser()) {
            history.pushState(null, null, location.href);
        }
    });
}
