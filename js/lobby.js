/**
 * ניהול עמוד הלובי: אימות חיבור, הצגת נתוני משתמש, טבלת שיאים והיסטוריה
 */

const currentUser = getCurrentUser();

// אם המשתמש לא מחובר או שפג תוקף הסשן - החזר לדף הכניסה
if (!currentUser) {
    window.location.href = '../index.html';
} else {
    initLobby();
}

function initLobby() {
    // הצגת שם המשתמש והניקוד המצטבר
    document.getElementById('display-name').textContent = currentUser.fullName;
    document.getElementById('user-score').textContent = currentUser.totalScore || 0;

    renderLeaderboard();
    renderUserHistory();
}

/**
 * בניית טבלת המובילים מכלל המשתמשים במערכת
 */
function renderLeaderboard() {
    const users = getAllUsers();
    // מיון המשתמשים מהניקוד הגבוה לנמוך
    const sortedUsers = [...users].sort((a, b) => (b.totalScore || 0) - (a.totalScore || 0));
    
    const tbody = document.getElementById('leaderboard-body');
    tbody.innerHTML = '';

    sortedUsers.forEach((user, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${index + 1}</td>
            <td><strong>${user.username}</strong></td>
            <td>${user.totalScore || 0}</td>
            <td>${user.lastLogin || '-'}</td>
        `;
        tbody.appendChild(tr);
    });
}

/**
 * הצגת היסטוריית המשחקים של המשתמש המחובר
 */
function renderUserHistory() {
    const tbody = document.getElementById('history-body');
    tbody.innerHTML = '';

    const history = currentUser.history || [];

    if (history.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">עדיין לא שיחקת באף משחק. בחר משחק למעלה!</td></tr>';
        return;
    }

    // הצגת 10 הפעילויות האחרונות
    history.slice(0, 10).forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.game}</td>
            <td>${item.result}</td>
            <td>+${item.score}</td>
            <td>${item.date}</td>
        `;
        tbody.appendChild(tr);
    });
}

// כפתור התנתקות
document.getElementById('logout-btn').addEventListener('click', () => {
    logoutUser();
    window.location.href = '../index.html';
});
