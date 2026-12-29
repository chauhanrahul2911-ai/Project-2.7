// --- SCREEN 1: SUBJECTS DISPLAY ---
function buildSubjectCards() {
    const container = document.getElementById('subjects-container');
    container.innerHTML = "";

    syllabusSubjects.forEach((subKey) => {
        let progress = getSubjectProgress(subKey);
        let subObj = subjectData[subKey];
        let gujSubjectName = subObj.gujName;
        let iconPath = subObj.iconImg || "";
        let fallbackEmoji = subObj.iconEmoji || "📚";

        const card = document.createElement('div');
        card.className = "card";
        card.onclick = () => goToBranchSelect(subKey);

        card.innerHTML = `
            <div class="card-left">
                <div class="card-icon-box">
                    <span class="fallback-emoji" id="emoji-${subKey}">${fallbackEmoji}</span>
                    ${iconPath ? `
                        <img src="${iconPath}"
                             alt="${gujSubjectName}"
                             class="card-img-icon"
                             onload="document.getElementById('emoji-${subKey}').style.display='none'"
                             onerror="this.style.display='none'; document.getElementById('emoji-${subKey}').style.display='inline'">
                    ` : ''}
                </div>
                <span class="card-title">${gujSubjectName}</span>
            </div>
            <div class="ring" style="--pct:${progress};"><div class="ring-inner">${progress}%</div></div>
        `;
        container.appendChild(card);
    });
}
