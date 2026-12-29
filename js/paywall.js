function openPaywall() { openPopup('paywall-modal'); }
function closePaywall() { closePopup('paywall-modal'); }

// --- REAL PAYMENT via Razorpay (see js/razorpay-config.js for setup) ---
// No backend: Razorpay's own popup collects payment details directly and
// tells us via `handler` only when it succeeds. Same guarded pattern as
// Firebase — if the SDK/key isn't ready, fail with a clear message
// instead of crashing.
function razorpayReady() {
    return typeof Razorpay !== 'undefined'
        && typeof RAZORPAY_KEY_ID !== 'undefined'
        && RAZORPAY_KEY_ID
        && RAZORPAY_KEY_ID !== "PASTE_YOUR_KEY_ID_HERE";
}

async function startRazorpayPayment() {
    if (!razorpayReady()) {
        alert("પેમેન્ટ સેવા હાલમાં સેટ થઈ રહી છે. કૃપા કરીને પછી પ્રયાસ કરો.");
        return;
    }
    if (!supabaseReady()) {
        alert("કૃપા કરીને પહેલા Google વડે લોગિન કરો.");
        return;
    }
    const { data: { session } } = await supabaseClient.auth.getSession();
    if (!session || !session.user) {
        // Shouldn't normally happen (paywall only opens for logged-in users),
        // but the webhook needs a user id to know whose account to unlock.
        alert("કૃપા કરીને પહેલા Google વડે લોગિન કરો.");
        return;
    }
    const userId = session.user.id;

    const options = {
        key: RAZORPAY_KEY_ID,
        amount: PREMIUM_PRICE_PAISE,
        currency: "INR",
        name: "શ્રી સરસ્વતી કરિયર એકેડમી",
        description: "પ્રીમિયમ ટેસ્ટ સિરીઝ અનલોક",
        // Carried through to the payment object Razorpay sends our webhook —
        // this is how the server-side unlock knows WHICH account to credit.
        notes: {
            supabaseUserId: userId
        },
        handler: function (response) {
            // Fires client-side the moment Razorpay confirms success. This gives
            // an INSTANT unlock on this browser for good UX — but it's now only
            // "optimistic": the premium_status table can no longer be written
            // from here (see supabase/schema.sql RLS policy). The Razorpay
            // webhook (supabase/functions/razorpay-webhook), running on
            // Razorpay's own server, is what actually confirms this server-side
            // and writes the row moments later — independent of whether this
            // browser stays open or not.
            isPremiumUser = true;
            localStorage.setItem('gsrtc_is_premium', 'true');
            localStorage.setItem('gsrtc_last_payment_id', response.razorpay_payment_id);
            closePaywall();
            updateProfileUI();
            buildSubjectCards();
            if (currentType) buildQuizRows();
            alert("🎉 પેમેન્ટ સફળ રહ્યું! બધા લોક ખુલી ગયા છે.");
        },
        modal: {
            // User closed the Razorpay popup without paying — not an error, just no-op.
            ondismiss: function () {}
        },
        prefill: {
            name: localStorage.getItem('gsrtc_logged_user') || ""
        },
        theme: { color: "#0f2340" }
    };

    const rzp = new Razorpay(options);
    rzp.on('payment.failed', function (response) {
        console.error("Razorpay payment failed:", response.error);
        alert("પેમેન્ટ નિષ્ફળ ગયું: " + (response.error && response.error.description ? response.error.description : "કૃપા કરીને ફરી પ્રયાસ કરો."));
    });
    rzp.open();
}
