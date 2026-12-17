/**
 * Lobby management: authentication, user data, leaderboard, and history.
 */

const currentUser = getCurrentUser();

// Redirect to the login page if the user is not logged in or the session expired.
if (!currentUser) {
    window.location.href = '../index.html';
} else {
    initLobby();
}

function initLobby() {
    document.getElementById('display-name').textContent = currentUser.fullName;
    document.getElementById('user-snake-score').textContent = currentUser.snakeHighScore || 0;
    document.getElementById('user-c4-wins').textContent = currentUser.connect4Wins || 0;

    renderLeaderboard();
    renderUserHistory();
}

function renderLeaderboard() {
    const users = getAllUsers();
    const sortedUsers = [...users].sort((a, b) => {
        const rankA = (a.snakeHighScore || 0) + ((a.connect4Wins || 0) * 50);
        const rankB = (b.snakeHighScore || 0) + ((b.connect4Wins || 0) * 50);
        return rankB - rankA;
    });
    
    const tbody = document.getElementById('leaderboard-body');
    tbody.innerHTML = '';

    sortedUsers.forEach((user, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${index + 1}</td>
            <td><strong>${user.username}</strong></td>
            <td>${user.snakeHighScore || 0}</td>
            <td>${user.connect4Wins || 0}</td>
        `;
        tbody.appendChild(tr);
    });
}


function renderUserHistory() {
    const tbody = document.getElementById('history-body');
    tbody.innerHTML = '';

    const history = currentUser.history || [];

    if (history.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">עדיין לא שיחקת באף משחק. בחר משחק למעלה!</td></tr>';
        return;
    }

    // Display the 10 latest activities.
    history.slice(0, 10).forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${item.game}</td>
            <td>${item.result}</td>
            <td>${item.score}</td>
            <td>${item.date}</td>
        `;
        tbody.appendChild(tr);
    });
}


// Logout button.
document.getElementById('logout-btn').addEventListener('click', () => {
    logoutUser();
    window.location.replace('../index.html');
});

