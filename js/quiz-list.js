// Normalizes whatever format mock_test.html saved (e.g. "01:12", "01:12 Min", or raw seconds)
// into a consistent "MMm SSs" display, e.g. "01m 30s"
function formatTestTime(raw) {
    if (!raw) return '';
    let cleaned = raw.toString().replace(/[^0-9:]/g, '');
    let minutes = 0, seconds = 0;

    if (cleaned.includes(':')) {
        let parts = cleaned.split(':');
        minutes = parseInt(parts[0]) || 0;
        seconds = parseInt(parts[1]) || 0;
    } else {
        let totalSeconds = parseInt(cleaned) || 0;
        minutes = Math.floor(totalSeconds / 60);
        seconds = totalSeconds % 60;
    }

    const mm = String(minutes).padStart(2, '0');
    const ss = String(seconds).padStart(2, '0');
    return `${mm}m ${ss}s`;
}

// --- SCREEN 4: QUIZ LIST ---
function goToQuizList(type) {
    currentType = type;

    let cleanBranchName = subjectData[currentSubject].branches[currentBranch].gujName;
    document.getElementById('current-list-title').innerText = `${cleanBranchName} - ${type}`;
    if (!isRestoring) {
      sessionStorage.setItem('last_active_type', currentType);
    }
    buildQuizRows();
    changeScreen('screen-quiz-list');
}

// --- SCREEN 4: QUIZ LIST CARDS + HEADER STATS ---
function buildQuizRows() {
    const container = document.getElementById('dynamic-list-container');
    container.innerHTML = "";

    const totalTests = subjectData[currentSubject].branches[currentBranch].totalTests;
    const branchGujName = subjectData[currentSubject].branches[currentBranch].gujName;

    for (let i = 1; i <= totalTests; i++) {
        let isLocked = (i > 3 && !isPremiumUser);
        let scoreKey = `${currentSubject}_${currentBranch}_${currentType}_${i}_score`;
        let timeKey = `${currentSubject}_${currentBranch}_${currentType}_${i}_time`;
        let savedScore = localStorage.getItem(scoreKey);
        let savedTime = localStorage.getItem(timeKey);

        let isAttempted = savedScore !== null;
        let scoreValue = isAttempted ? parseInt(savedScore) : 0;

        const row = document.createElement('div');
        row.className = `quiz-row-card ${isLocked ? 'locked' : ''}`;

        const testDisplayName = `${currentType} ${i}`;

        row.innerHTML = `
            <div class="quiz-card-left">
                <div class="quiz-status-icon ${isLocked ? 'lock-bg' : (isAttempted ? 'done-bg' : 'start-bg')}">
                    ${isLocked ? '🔒' : (isAttempted ? '✓' : '⚡')}
                </div>
                <div class="quiz-card-info">
                    <div class="quiz-card-title">${testDisplayName}</div>

                    ${isLocked
                        ? '<span class="status-tag lock-tag">પ્રીમિયમ ટેસ્ટ</span>'
                        : (isAttempted
                            ? `<div class="stats-pill-group">
                                <span class="score-pill-clean">🏆 ${scoreValue}%</span>
                                ${savedTime ? `<span class="time-pill-clean">⏱️ ${formatTestTime(savedTime)}</span>` : ''}
                               </div>`
                            : '<span class="unattempted-tag">હજુ સુધી ટેસ્ટ આપ્યો નથી</span>'
                          )
                    }
                </div>
            </div>

            <div class="quiz-card-right">
                <button type="button" class="quiz-action-btn ${isLocked ? 'btn-lock' : (isAttempted ? 'btn-retest' : 'btn-play')}">
                    ${isLocked ? 'Unlock →' : (isAttempted ? 'Retest →' : 'Start →')}
                </button>
            </div>
        `;

        row.onclick = function() {
            if (isLocked) {
                if (!localStorage.getItem('gsrtc_logged_user')) {
                    openLoginPrompt();
                } else {
                    openPaywall();
                }
            } else {
                localStorage.setItem('last_active_subject', currentSubject);
                localStorage.setItem('last_active_branch', currentBranch);
                localStorage.setItem('last_active_type', currentType);
                localStorage.setItem('last_active_branch_guj', branchGujName);
                localStorage.setItem('last_active_quiz_no', i);

                // 🔄 FRESH ATTEMPT ON CARD CLICK: the players (quiz_player.js / mock_script.js)
                // deliberately keep their saved progress/result state around so a page
                // REFRESH resumes instead of restarting. That saved state should only be
                // wiped when the user opens a test from this list again, right here.
                if (currentType === 'Quiz') {
                    localStorage.removeItem(`quiz_${currentSubject}_${currentBranch}_${currentType}_${i}_v1`);
                    window.location.href = `quiz_player.html`;
                } else {
                    localStorage.removeItem(`mock_${currentSubject}_${currentBranch}_${currentType}_${i}_v1`);
                    window.location.href = `mock_test.html`;
                }
            }
        };
        container.appendChild(row);
    }

    // Header stats: total tests, tests completed at 100%, and overall progress
    // (same average-score math used for the Quiz/Mock Test badges on Screen 3)
    const completedTests = getCompletedTestCount(currentSubject, currentBranch, currentType);
    const listProgress = getBranchProgress(currentSubject, currentBranch, currentType);

    const totalElem = document.getElementById('stat-total-tests');
    const compElem = document.getElementById('stat-completed-tests');
    const progElem = document.getElementById('stat-list-progress-perc');

    if (totalElem) totalElem.innerText = totalTests;
    if (compElem) compElem.innerText = completedTests;
    if (progElem) progElem.innerText = `${listProgress}%`;
}
