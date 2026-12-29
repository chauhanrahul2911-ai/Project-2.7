let currentSubject = "";
let currentBranch = "";
let currentType = "";
let isPremiumUser = (localStorage.getItem('gsrtc_is_premium') === 'true');
let isRestoring = false;

function changeScreen(screenId) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });

    document.getElementById(screenId).classList.add("active");
    window.scrollTo(0, 0);

    if (!isRestoring) {
        history.pushState({
            activeScreen: screenId,
            subject: currentSubject,
            branch: currentBranch,
            type: currentType
        }, "");
    }
}

// --- DYNAMIC PROGRESS TRACKING ---
function getBranchProgress(subjectKey, branchKey, typeName) {
    let totalSum = 0;
    const totalTests = subjectData[subjectKey].branches[branchKey].totalTests;

    for (let i = 1; i <= totalTests; i++) {
        let storageKey = `${subjectKey}_${branchKey}_${typeName}_${i}_score`;
        totalSum += parseInt(localStorage.getItem(storageKey)) || 0;
    }
    return Math.round(totalSum / totalTests) || 0;
}

function getSubjectProgress(subjectKey) {
    let totalPercentageSum = 0;
    const branches = Object.keys(subjectData[subjectKey].branches);

    if (branches.length === 0) return 0;

    branches.forEach(branchKey => {
        let qProg = getBranchProgress(subjectKey, branchKey, 'Quiz');
        let mProg = getBranchProgress(subjectKey, branchKey, 'Mock Test');
        totalPercentageSum += ((qProg + mProg) / 2);
    });

    return Math.round(totalPercentageSum / branches.length) || 0;
}

function getOverallAppProgress() {
    let totalSum = 0;
    syllabusSubjects.forEach(subKey => { totalSum += getSubjectProgress(subKey); });
    return Math.round(totalSum / syllabusSubjects.length) || 0;
}

// Counts how many tests in this branch+type have a saved score of exactly 100%
function getCompletedTestCount(subjectKey, branchKey, typeName) {
    const totalTests = subjectData[subjectKey].branches[branchKey].totalTests;
    let completed = 0;

    for (let i = 1; i <= totalTests; i++) {
        let storageKey = `${subjectKey}_${branchKey}_${typeName}_${i}_score`;
        let saved = localStorage.getItem(storageKey);
        if (saved !== null && parseInt(saved) === 100) {
            completed++;
        }
    }
    return completed;
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// --- POPUP/SIDEBAR OPEN/CLOSE (shared, so hardware back button can close
// whichever one is open instead of navigating screens — see window.onpopstate) ---
let openPopupId = null;      // id of whatever overlay (modal or sidebar) is open, or null
let openPopupCloseFn = null; // the function to call to close it

function registerOpen(id, closeFn) {
    openPopupId = id;
    openPopupCloseFn = closeFn;
}
function registerClosed(id) {
    if (openPopupId === id) {
        openPopupId = null;
        openPopupCloseFn = null;
    }
}

function openPopup(id) {
    document.getElementById(id).style.display = 'flex';
    registerOpen(id, () => closePopup(id));
}
function closePopup(id) {
    document.getElementById(id).style.display = 'none';
    registerClosed(id);
}
