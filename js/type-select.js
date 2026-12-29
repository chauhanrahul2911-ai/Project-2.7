// --- SCREEN 3: TYPE SELECT ---
function goToTypeSelect(branchKey) {
    currentBranch = branchKey;

    let cleanBranchName = subjectData[currentSubject].branches[branchKey].gujName;
    document.getElementById('current-subject-name').innerText = cleanBranchName;

    let quizProg = getBranchProgress(currentSubject, branchKey, 'Quiz');
    let mockProg = getBranchProgress(currentSubject, branchKey, 'Mock Test');

    document.getElementById('quiz-type-ring').style.setProperty('--pct', quizProg);
    document.getElementById('quiz-type-perc').innerText = `${quizProg}%`;
    document.getElementById('mock-type-ring').style.setProperty('--pct', mockProg);
    document.getElementById('mock-type-perc').innerText = `${mockProg}%`;

    if (!isRestoring) {
      sessionStorage.setItem('last_active_branch', currentBranch);
    }
    changeScreen('screen-type-select');
}
