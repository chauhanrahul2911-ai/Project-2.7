// --- SCREEN 2: BRANCH/CHAPTERS GRID GENERATOR ---
function goToBranchSelect(subjectKey) {
    currentSubject = subjectKey;

    let cleanSubjectName = subjectData[subjectKey].gujName;
    const titleElem = document.getElementById('current-subject-title-branch');
    if (titleElem) titleElem.innerText = cleanSubjectName;

    const branches = Object.keys(subjectData[subjectKey].branches);
    const totalChapters = branches.length;
    let completedChapters = 0;

    const container = document.getElementById('branches-container');
    container.innerHTML = "";

    branches.forEach((branchKey, index) => {
        let qProg = getBranchProgress(subjectKey, branchKey, 'Quiz');
        let mProg = getBranchProgress(subjectKey, branchKey, 'Mock Test');
        let branchProgress = Math.round((qProg + mProg) / 2) || 0;

        if (branchProgress >= 100) {
            completedChapters++;
        }

        let cleanBranchName = subjectData[subjectKey].branches[branchKey].gujName;

        const card = document.createElement('div');
        card.className = "card";
        card.onclick = () => goToTypeSelect(branchKey);
        card.innerHTML = `
            <div class="card-left">
                <span class="chapter-index">${String(index + 1).padStart(2, '0')}</span>
                <span class="card-title">${cleanBranchName}</span>
            </div>
            <div class="ring" style="--pct:${branchProgress};"><div class="ring-inner">${branchProgress}%</div></div>
        `;
        container.appendChild(card);
    });

    let subjectOverallProgress = getSubjectProgress(subjectKey);

    const totalElem = document.getElementById('stat-total-chapters');
    const compElem = document.getElementById('stat-completed-chapters');
    const progElem = document.getElementById('stat-progress-perc');

    if (totalElem) totalElem.innerText = totalChapters;
    if (compElem) compElem.innerText = completedChapters;
    if (progElem) progElem.innerText = `${subjectOverallProgress}%`;

    if (!isRestoring) {
      sessionStorage.setItem('last_active_subject', currentSubject);
    }
    changeScreen('screen-branches');
}
