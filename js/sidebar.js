// --- SIDEBAR TOGGLE ---
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const isOpening = !sidebar.classList.contains('open');
    sidebar.classList.toggle('open');
    document.getElementById('sidebar-overlay').classList.toggle('show');
    if (isOpening) {
        registerOpen('sidebar', closeSidebar);
    } else {
        registerClosed('sidebar');
    }
}
function closeSidebar() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebar-overlay').classList.remove('show');
    registerClosed('sidebar');
}

function changeScreenFromSidebar() {
    const screens = ["screen-subjects", "screen-branches", "screen-type-select", "screen-quiz-list"];
    const currentScreen = history.state ? history.state.activeScreen : "screen-subjects";
    const steps = screens.indexOf(currentScreen);

    if (steps > 0) {
        history.go(-steps);
    }
    toggleSidebar();
}

// --- SIDEBAR PROFILE RENDER ---
function updateProfileUI() {
    const profileArea = document.getElementById('profile-area');
    const userName = localStorage.getItem('gsrtc_logged_user');
    const userPhoto = localStorage.getItem('gsrtc_user_photo');
    const overallProgress = getOverallAppProgress();

    if (userName) {
        let firstLetter = escapeHtml(userName.charAt(0));
        const safeName = escapeHtml(userName);
        const avatarHtml = userPhoto
            ? `<img class="avatar" src="${escapeHtml(userPhoto)}" alt="" referrerpolicy="no-referrer" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'avatar',textContent:'${firstLetter}'}))">`
            : `<div class="avatar">${firstLetter}</div>`;
        profileArea.innerHTML = `
            <div class="profile-top-row">
                <div class="profile-left">
                    ${avatarHtml}
                    <div class="profile-info">
                        <div class="profile-name">${safeName}</div>
                        <div class="profile-status">${isPremiumUser ? '👑 Premium Account' : '📝 Free Account'}</div>
                    </div>
                </div>
                <div class="ring" style="--pct:${overallProgress};"><div class="ring-inner">${overallProgress}%</div></div>
            </div>
            <div class="logout-row">
                <button class="logout-btn" onclick="openLogoutConfirm()">🚪 Logout</button>
            </div>
        `;
    } else {
        profileArea.innerHTML = `
            <div class="profile-left" style="width:100%; justify-content:space-between;">
                <span style="font-size:0.9rem; color:#9ca3af;">તૈયારી ટ્રેક કરવા માટે:</span>
                <button class="btn" style="padding:6px 15px; font-size:0.85rem;" onclick="loginWithGoogle()">Login</button>
            </div>
        `;
    }
}
