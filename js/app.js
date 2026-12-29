// Keeps the UI in sync with the real Supabase session — fires once
// immediately on page load with whatever session already exists (restores
// a returning user automatically, including right after the Google
// redirect comes back), and again any time sign-in/sign-out happens.
if (supabaseReady()) {
    supabaseClient.auth.onAuthStateChange((event, session) => {
        const user = session && session.user;
        if (user) {
            const name = (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) || "વપરાશકર્તા";
            const photo = user.user_metadata && user.user_metadata.avatar_url;
            localStorage.setItem('gsrtc_logged_user', name);
            if (photo) localStorage.setItem('gsrtc_user_photo', photo);
            syncPremiumFromCloud(user.id);
        } else {
            localStorage.removeItem('gsrtc_logged_user');
            localStorage.removeItem('gsrtc_user_photo');
            isPremiumUser = false;
            localStorage.removeItem('gsrtc_is_premium');
            localStorage.removeItem('gsrtc_last_payment_id');
        }
        updateProfileUI();
    });
}

// --- DASHBOARD INIT & HISTORY ---
function initDashboard() {
    if (typeof PREMIUM_PRICE_INR !== 'undefined') {
        document.getElementById('paywall-price').innerText = `₹${PREMIUM_PRICE_INR}`;
    }
    updateProfileUI();
    buildSubjectCards();

    const state = history.state;
    if (!state || state.activeScreen === "screen-subjects") return;

    isRestoring = true;

    if (state.activeScreen === "screen-branches") {
        goToBranchSelect(state.subject);
    }
    else if (state.activeScreen === "screen-type-select") {
        goToBranchSelect(state.subject);
        goToTypeSelect(state.branch);
    }
    else if (state.activeScreen === "screen-quiz-list") {
        goToBranchSelect(state.subject);
        goToTypeSelect(state.branch);
        goToQuizList(state.type);
    }

    isRestoring = false;
}

window.onpopstate = function () {
    if (openPopupId) {
        // Back button pressed while a popup/sidebar was open — close it, and
        // move forward again to cancel the back-navigation the browser just
        // did, so the underlying screen doesn't change. This only moves the
        // position pointer (no entries added or removed), which real mobile
        // back-button behavior handles far more predictably than trying to
        // rebuild the entry with pushState from inside a popstate handler.
        const closeFn = openPopupCloseFn;
        if (closeFn) closeFn();
        history.go(1);
        return;
    }

    const lastScreen = history.state?.activeScreen;
    if (!lastScreen) return;

    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });

    document.getElementById(lastScreen).classList.add("active");
    window.scrollTo(0, 0);
};

function isBackForwardNavigation(event) {
    const nav = performance.getEntriesByType?.("navigation")?.[0];
    if (nav && nav.type === "back_forward") return true;
    if (event.persisted) return true;
    if (window.performance && window.performance.navigation && window.performance.navigation.type === 2) return true;
    return false;
}

window.onload = function(event) {
    if (!history.state) {
        history.replaceState({ activeScreen: "screen-subjects" }, "");
    }
    initDashboard();
};

window.onpageshow = function(event) {
    if (isBackForwardNavigation(event)) {
        initDashboard();
    }
};
