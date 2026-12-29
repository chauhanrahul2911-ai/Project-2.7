// --- AUTH & PAYMENT LOGIC ---
// Real Google Sign-In via Supabase (see js/supabase-config.js for setup).
// Scope is deliberately "identity only": we still store the display name
// (and now photo) in localStorage under the SAME keys as before, so every
// existing premium-lock / profile-render check keeps working unchanged.
// Progress stays 100% local; premium status now ALSO syncs to Firestore
// (keyed by the user's Supabase user id) so it survives a browser-data-clear
// or a device switch — see js/supabase-config.js for the Supabase setup.
//
// Guarded: if the Supabase SDK failed to load (blocked by an ad-blocker,
// offline, or supabase-config.js not filled in yet), the rest of the app
// should keep working — only the Login button should fail, with a clear message.
function supabaseReady() {
    return typeof supabaseClient !== 'undefined' && supabaseClient !== null;
}

function loginWithGoogle() {
    if (!supabaseReady()) {
        alert("લોગિન સેવા હાલમાં ઉપલબ્ધ નથી. કૃપા કરીને પછી પ્રયાસ કરો.");
        return;
    }
    // Supabase's Google sign-in is a full-page redirect (not a popup like
    // Firebase) — the browser navigates to Google, then back to this same
    // page once signed in. onAuthStateChange (below) picks up the session
    // automatically on that return trip.
    supabaseClient.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + window.location.pathname }
    }).then(({ error }) => {
        if (error) {
            console.error("Google Sign-In failed:", error);
            alert("લોગિન નિષ્ફળ ગયું. કૃપા કરીને ફરી પ્રયાસ કરો.");
        }
    });
}

function logoutUser() {
    if (!supabaseReady()) return;
    supabaseClient.auth.signOut().then(() => {
        localStorage.removeItem('gsrtc_logged_user');
        localStorage.removeItem('gsrtc_user_photo');
        // Clear the LOCAL premium flag too — it belongs to the account that
        // just logged out. Without this, a different Google account signing
        // in on this same browser would incorrectly inherit "Premium".
        isPremiumUser = false;
        localStorage.removeItem('gsrtc_is_premium');
        localStorage.removeItem('gsrtc_last_payment_id');
        updateProfileUI();
        buildSubjectCards();
        if (currentType) buildQuizRows();
    });
}

// Pulls this user's premium status from Supabase (source of truth — only
// the Razorpay webhook, supabase/functions/razorpay-webhook, is allowed to
// write it now) and re-renders. Runs on every login / page-load-with-
// existing-session.
//
// Note: right after a fresh payment, the webhook may take a few seconds
// to land, so this can briefly read "not yet premium" even though the
// local optimistic unlock (set in startRazorpayPayment's handler) already
// shows Premium in the UI. That's expected — this just brings the local
// flag in line with the confirmed server record once it's there, and a
// re-login/refresh shortly after payment will already show it correctly.
function syncPremiumFromCloud(userId) {
    if (!supabaseReady()) return;
    supabaseClient
        .from('premium_status')
        .select('is_premium')
        .eq('user_id', userId)
        .maybeSingle()
        .then(({ data, error }) => {
            if (error) {
                // Offline or rules issue — keep whatever premium state was already
                // showing locally rather than yanking access away on a network blip.
                console.error("Could not fetch premium status from Supabase:", error);
                return;
            }
            const cloudPremium = !!(data && data.is_premium === true);
            isPremiumUser = cloudPremium;
            if (cloudPremium) {
                localStorage.setItem('gsrtc_is_premium', 'true');
            } else {
                localStorage.removeItem('gsrtc_is_premium');
            }
            updateProfileUI();
            buildSubjectCards();
            if (currentType) buildQuizRows();
        });
}

function openLoginPrompt() { openPopup('login-prompt-modal'); }
function closeLoginPrompt() { closePopup('login-prompt-modal'); }

function openLogoutConfirm() { openPopup('logout-confirm-modal'); }
function closeLogoutConfirm() { closePopup('logout-confirm-modal'); }
function confirmLogout() {
    closeLogoutConfirm();
    logoutUser();
}
