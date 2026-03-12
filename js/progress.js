// ============================================================
// progress.js – User Progress, Badges, Stats & Khatmah
// ============================================================

let progressInitialized = false;

function initProgressTab() {
    if (progressInitialized) return;
    progressInitialized = true;

    updateProgressUI();
}

function updateProgressUI() {
    const stats = LS.get('sadaqah_stats') || {};

    // Update numbers
    document.getElementById('stat-hasanat').textContent = (stats.hasanat || 0).toLocaleString('ar');
    document.getElementById('stat-letters').textContent = (stats.letters || 0).toLocaleString('ar');
    document.getElementById('stat-listened').textContent = (stats.ayahsRead || 0).toLocaleString('ar'); // Assuming this includes read/listened
    document.getElementById('stat-streak').textContent = stats.streak || 0;

    // Calculate Khatmah Progress
    const completedSurahs = stats.completedSurahs || [];
    const pct = Math.floor((completedSurahs.length / 114) * 100);

    document.getElementById('khatmah-percent').textContent = `${pct}%`;
    document.getElementById('surahs-read').textContent = completedSurahs.length;
    document.getElementById('ayahs-read').textContent = stats.ayahsRead || 0;

    // Circle progress
    const circle = document.getElementById('khatmah-circle');
    if (circle) {
        const dashoffset = 283 - (283 * pct) / 100;
        circle.style.strokeDasharray = `283`;
        circle.style.strokeDashoffset = dashoffset;
    }

    // Last Position
    if (stats.lastPosition && SURAHS[stats.lastPosition.surah - 1]) {
        const surahInfo = SURAHS[stats.lastPosition.surah - 1];
        document.getElementById('last-position-card').style.display = 'flex';
        document.getElementById('last-position-text').textContent =
            `سورة ${surahInfo.ar} - آية ${stats.lastPosition.ayah}`;
    } else {
        document.getElementById('last-position-card').style.display = 'none';
    }

    renderReadSurahsGrid(completedSurahs, stats.lastPosition?.surah);
    renderAchievementBadges('badges-grid');
}

function renderReadSurahsGrid(completedSurahs, currentSurah) {
    const grid = document.getElementById('read-surahs-grid');
    grid.innerHTML = '';

    const stats = LS.get('sadaqah_stats') || {};
    const surahProgress = stats.surahProgress || {}; // { surahNum: { ayahCount, percent } }

    // Create sections
    const progressSection = document.createElement('div');
    progressSection.className = 'progress-section-group';
    progressSection.innerHTML = '<h5>سور قيد القراءة</h5>';
    const progressGrid = document.createElement('div');
    progressGrid.className = 'read-surahs-grid';
    progressSection.appendChild(progressGrid);

    const completedSection = document.createElement('div');
    completedSection.className = 'progress-section-group';
    completedSection.innerHTML = '<h5>سور مكتملة</h5>';
    const completedGrid = document.createElement('div');
    completedGrid.className = 'read-surahs-grid';
    completedSection.appendChild(completedGrid);

    let progressCount = 0;
    let completedCount = 0;

    SURAHS.forEach(s => {
        const isRead = completedSurahs.includes(s.n);
        const progress = surahProgress[s.n] || (isRead ? { percent: 100 } : { percent: 0 });
        const isCurrent = (s.n === currentSurah);

        if (progress.percent > 0 || isRead) {
            const card = document.createElement('div');
            card.className = `read-surah-card${isRead ? ' read' : ''}${isCurrent ? ' current' : ''}`;
            card.innerHTML = `
                <div class="surah-card-header">
                    <span class="surah-card-name">${s.ar}</span>
                    <span class="surah-card-percent">${progress.percent}%</span>
                </div>
                <div class="surah-card-bar">
                    <div class="surah-card-fill" style="width: ${progress.percent}%"></div>
                </div>
            `;
            card.onclick = () => {
                switchTab('quran');
                openSurahReader(s.n);
            };

            if (isRead || progress.percent === 100) {
                completedGrid.appendChild(card);
                completedCount++;
            } else {
                progressGrid.appendChild(card);
                progressCount++;
            }
        }
    });

    if (progressCount > 0) grid.appendChild(progressSection);
    if (completedCount > 0) grid.appendChild(completedSection);

    if (progressCount === 0 && completedCount === 0) {
        grid.innerHTML = '<p style="text-align:center;color:var(--text-dim);padding:20px;">لم تبدأ قراءة أي سورة بعد</p>';
    }
}
