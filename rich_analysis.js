// ============================================================
// RICH ANALYSIS RENDERER (PREMIUM)
// ============================================================

window._renderAnalysisResult = function(data, url) {
    var resultBox = document.getElementById('summary-result');
    if (!resultBox) return;
    resultBox.classList.remove('hidden');
    resultBox.style.display = 'block';
    
    var deep = data.deepAnalysis || data.deepDive || "";
    var tools = (Array.isArray(data.tools) && data.tools.length > 0) ? data.tools : ['AI Analysis', 'Note Taking', 'Strategic Planning'];
    var transcript = data.transcript || "No transcript available.";
    var score = data.score || 90;
    var expertise = data.expertise || 'Expert';
    var duration = data.duration || '00:00';
    var reasons = (Array.isArray(data.reasons) && data.reasons.length > 0) ? data.reasons : ['Deep insight', 'Practical value', 'Skill building'];
    var keyPoints = (Array.isArray(data.keyPoints) && data.keyPoints.length > 0) ? data.keyPoints : ['Key takeaway 1', 'Key takeaway 2', 'Key takeaway 3'];
    var flashcards = (Array.isArray(data.flashcards) && data.flashcards.length > 0) ? data.flashcards : [{q: 'Main Concept?', a: 'Detailed explanation of the main concept from the video.'}];
    var glossary = (Array.isArray(data.glossary) && data.glossary.length > 0) ? data.glossary : [{term: 'Concept', def: 'Technical definition derived from analysis.'}];
    var quotes = (Array.isArray(data.quotes) && data.quotes.length > 0) ? data.quotes : ['"Excellent content for deep learning."'];
    var mindMap = (Array.isArray(data.mindMap) && data.mindMap.length > 0) ? data.mindMap : [{parent: 'Core Idea', children: ['Subtopic 1', 'Subtopic 2']}];

    var ui = data.ui || {};
    var ytId = (url.match(/(?:v=|\/|youtu\.be\/)([\w-]{11})/) || [])[1];
    var thumbUrl = ytId ? `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg` : 'assets/images/gallery/placeholder_video.png';

    var radius = 54;
    var circ = 2 * Math.PI * radius;
    var offset = circ - (score / 100) * circ;

    var html = `
        <div class="analysis-content-area">
            <!-- HEADER (Image 5 Style) -->
            <div class="analysis-header-grid">
                <div class="analysis-thumbnail-box">
                    <img src="${thumbUrl}" alt="Thumb" onerror="this.src='https://img.youtube.com/vi/${ytId}/hqdefault.jpg'">
                </div>
                <div class="analysis-header-info">
                    <h1 class="analysis-main-title">${data.title || (ui.summaryTitle || 'Video Analysis')}</h1>
                    <div class="analysis-meta-pills">
                        <div class="meta-pill expert"><span>●</span> ${ui.expertiseLabel || expertise}</div>
                        <div class="meta-pill time"><i class="far fa-clock"></i> ${duration} (${ui.durationLabel || 'Duration'})</div>
                        <div class="meta-pill transcript"><i class="fas fa-check-circle"></i> ${ui.transcriptLabel || 'Transcript Available'}</div>
                    </div>
                    <div style="font-size:1.15rem; line-height:1.7; color:#555; margin-bottom: 2rem;">
                        ${data.summary ? data.summary.split('\n')[0] : 'Detailed content analysis...'}
                    </div>
                </div>
            </div>

            <!-- KEY MATRICS & REASONS -->
            <div class="rich-section-card" style="margin-bottom:3rem;">
                <div class="summary-at-a-glance">
                    <div class="score-display-box">
                        <div class="circular-score">
                            <svg width="140" height="140">
                                <circle class="bg" cx="70" cy="70" r="${radius}"></circle>
                                <circle class="progress" cx="70" cy="70" r="${radius}" 
                                    style="stroke-dasharray: ${circ}; stroke-dashoffset: ${offset}; transition: stroke-dashoffset 1s ease-out;"></circle>
                            </svg>
                            <div class="score-text" style="color:#ff9800;">${score}%</div>
                        </div>
                        <div class="povinne-badge" style="background:#ff9800; color:#fff;">${ui.importance || 'IMPORTANCE'}</div>
                    </div>

                    <div class="reasons-column">
                        <h3 style="color:#666; font-size:1.1rem; margin-bottom:1rem;"><i class="fas fa-bullseye"></i> ${ui.whyWatch || 'WHY WATCH THIS?'}</h3>
                        <div class="reasons-list">
                            ${reasons.map(r=>`<div class="reason-item"><i class="fas fa-chevron-right" style="color:#ff9800; font-size:0.8rem;"></i> <span>${r}</span></div>`).join('')}
                        </div>
                    </div>

                    <div class="pc-side-column">
                         <div style="margin-bottom:1.5rem;">
                            <h3 style="color:#2e7d32; font-size:0.9rem; letter-spacing:1px;">${ui.benefits || 'BENEFITS'}</h3>
                            <ul style="list-style:none; padding:0; margin-top:0.5rem;">${(data.prosCons?.pros || []).slice(0,3).map(p=>`<li style="margin-bottom:5px; font-size:0.95rem;">• ${p}</li>`).join('')}</ul>
                         </div>
                         <div>
                            <h3 style="color:#d32f2f; font-size:0.9rem; letter-spacing:1px;">${ui.cons || 'WEAK POINTS'}</h3>
                            <ul style="list-style:none; padding:0; margin-top:0.5rem;">${(data.prosCons?.cons || []).slice(0,3).map(c=>`<li style="margin-bottom:5px; font-size:0.95rem;">• ${c}</li>`).join('')}</ul>
                         </div>
                    </div>
                </div>
            </div>

            <div class="analysis-vertical-stack">
                <!-- CHARTS -->
                <div class="rich-section-card">
                    <h2 class="section-title"><i class="fas fa-chart-line"></i> ${ui.analyticsTitle || 'ANALYTIC CHARTS'}</h2>
                    
                    <!-- Primary Trend Chart (Full Width) -->
                    <div class="chart-card full-width-chart" style="margin-bottom: 2rem;">
                        <h3>📈 ${ui.charts?.importanceCurve || 'IMPORTANCE CURVE'}</h3>
                        <div class="chart-container" style="height: 350px;">
                            <canvas id="lineChart"></canvas>
                        </div>
                    </div>

                    <div class="analysis-charts-grid">
                        <div class="chart-card">
                            <h3>🥧 ${ui.charts?.contentDistribution || 'CONTENT DISTRIBUTION'}</h3>
                            <div class="chart-container">
                                <canvas id="pieChart"></canvas>
                            </div>
                        </div>
                        <div class="chart-card">
                            <h3>📊 ${ui.charts?.videoProfile || 'VIDEO PROFILE'}</h3>
                            <div class="chart-container">
                                <canvas id="radarChart"></canvas>
                            </div>
                        </div>
                        <div class="chart-card">
                            <h3>🧪 ${ui.charts?.metrics || 'QUALITY METRICS'}</h3>
                            <div class="chart-container" style="height: 250px;">
                                <canvas id="barChart"></canvas>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- EXECUTIVE SUMMARY -->
                <div class="rich-section-card">
                    <h2 class="section-title"><i class="fas fa-align-left"></i> ${ui.summaryTitle || 'EXECUTIVE SUMMARY'}</h2>
                    <div style="line-height:1.8; font-size:1.15rem; color:#444; white-space:pre-wrap;">${data.summary || 'Comprehensive analysis of the video content and key takeaways.'}</div>
                </div>

                <!-- KEY POINTS -->
                <div class="rich-section-card">
                    <h2 class="section-title"><i class="fas fa-lightbulb"></i> ${ui.keyPoints || 'KEY TAKEAWAYS'}</h2>
                    <div class="key-points-stack" style="display:flex; flex-direction:column; gap:1.2rem;">
                        ${keyPoints.map(p=>`<div class="kp-item" style="background:#fafafa; border-radius:16px; padding:1.5rem; display:flex; gap:1.5rem; align-items:center; border-left: 6px solid #ff9800;">
                            <i class="fas fa-check-circle" style="color:#ff9800; font-size: 1.4rem;"></i> 
                            <span style="font-weight:600; color:#333; font-size:1.1rem;">${p}</span>
                        </div>`).join('')}
                    </div>
                </div>

                <!-- DEEP ANALYSIS -->
                <div class="rich-section-card">
                    <h2 class="section-title"><i class="fas fa-search"></i> ${ui.deepAnalysis || 'DEEP DIVE'}</h2>
                    <div style="white-space:pre-wrap; line-height:2; font-size:1.15rem; color:#333; max-width:900px;">${deep}</div>
                </div>

                <!-- TOOLS & SKILLS -->
                <div class="rich-section-card">
                    <h2 class="section-title" style="color:#333;"><i class="fas fa-tools"></i> ${ui.toolsTitle || 'TOOLS & SKILLS'}</h2>
                    <div class="tool-bubbles-grid" style="display:flex; flex-wrap:wrap; gap:1rem; background: transparent; padding:0;">
                        ${tools.map(t=>`<span class="tool-bubble" style="background:#fff; border:2px solid #ff9800; color:#ff9800; padding:0.6rem 1.5rem; border-radius:50px; font-weight:800; font-size:0.95rem; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">${typeof t === 'string' ? t : t.name}</span>`).join('')}
                    </div>
                </div>

                <!-- FLASHCARDS -->
                <div class="rich-section-card">
                    <h2 class="section-title"><i class="fas fa-id-card"></i> ${ui.flashcardsTitle || 'PRACTICE FLASHCARDS'}</h2>
                    <div class="flashcard-deck-container">
                        <div class="flashcard-wrapper" onclick="window.flipFlashcard()">
                            <div id="flashcard-inner" class="flashcard-inner">
                                <div class="card-front">
                                    <div id="flashcard-q" class="flashcard-q">${flashcards[0]?.q || '...'}</div>
                                    <div style="margin-top:2rem; color:#ff9800; font-weight:700; text-transform: uppercase;">${ui.flashcardsFlip || 'CLICK FOR ANSWER'}</div>
                                </div>
                                <div class="card-back">
                                    <div id="flashcard-a" class="flashcard-a">${flashcards[0]?.a || '...'}</div>
                                    <div style="margin-top:2rem; color:#888; font-weight:600; text-transform: uppercase;">${ui.flashcardsBack || 'Back'}</div>
                                </div>
                            </div>
                        </div>
                        <div class="deck-navigation">
                            <button class="nav-arrow" onclick="window.navigateFlashcards(-1)"><i class="fas fa-arrow-left"></i></button>
                            <div id="card-counter" class="card-counter">${flashcards.length > 0 ? '1' : '0'} / ${flashcards.length}</div>
                            <button class="nav-arrow" onclick="window.navigateFlashcards(1)"><i class="fas fa-arrow-right"></i></button>
                        </div>
                    </div>
                </div>

                <!-- MIND MAP -->
                <div class="rich-section-card">
                    <h2 class="section-title"><i class="fas fa-brain"></i> ${ui.mindMapTitle || 'CONCEPT MIND MAP'}</h2>
                    <div class="mindmap-visual" style="border: 1px solid #f0f0f0; background: #fffbff; padding: 3rem;">
                        <div class="mind-root" style="background: #ff9800; color: #fff; display: inline-block; padding: 1rem 2rem; border-radius: 50px; box-shadow: 0 10px 20px rgba(255,152,0,0.2); margin-bottom: 3rem;">${data.title || 'Main Topic'}</div>
                        <div class="mind-tree-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; text-align: left;">
                            ${mindMap.length > 0 ? mindMap.map(m => {
                                if (typeof m === 'string') {
                                    return `
                                    <div class="mind-card" style="background:#fff; padding:1.5rem; border-radius:24px; border: 1px solid #eee; box-shadow: 0 5px 15px rgba(0,0,0,0.03);">
                                        <div style="font-weight:900; color:#333; display:inline-block; padding-bottom:4px;">${m}</div>
                                    </div>`;
                                }
                                return `
                                <div class="mind-card" style="background:#fff; padding:1.5rem; border-radius:24px; border: 1px solid #eee; box-shadow: 0 5px 15px rgba(0,0,0,0.03);">
                                    <div style="font-weight:900; color:#333; margin-bottom:1rem; border-bottom:2px solid #ff9800; display:inline-block; padding-bottom:4px;">${m.parent || 'Topic'}</div>
                                    <div style="display:flex; flex-wrap:wrap; gap:0.6rem;">
                                        ${(m.children||[]).map(c=>`<span style="background:#f5f5f5; color:#666; padding:0.4rem 0.8rem; border-radius:10px; font-size:0.85rem; font-weight:600; border:1px solid #eee;">${c}</span>`).join('')}
                                    </div>
                                </div>
                            `;}).join('') : '<p style="color:#999;">Map was not generated...</p>'}
                        </div>
                    </div>
                </div>

                <!-- GLOSSARY & QUOTES (Vertical Stack) -->
                <div class="glossary-quotes-column" style="display:flex; flex-direction:column; gap:3rem;">
                    <div class="rich-section-card">
                        <h2 class="section-title"><i class="fas fa-book"></i> ${ui.glossary || 'GLOSSARY'}</h2>
                        <div class="glossary-grid" style="display:flex; flex-direction:column; gap:1rem;">
                            ${glossary.map(g=>`<div class="glossary-item">
                                <span class="glossary-term">${g.term}</span>
                                <span class="glossary-def">${g.def}</span>
                            </div>`).join('') || '...'}
                        </div>
                    </div>
                    <div class="rich-section-card">
                        <h2 class="section-title"><i class="fas fa-quote-left"></i> ${ui.quotes || 'KEY QUOTES'}</h2>
                        <div class="quotes-list">
                            ${quotes.map(q=>`<div class="quote-item">${q}</div>`).join('') || '...'}
                        </div>
                    </div>
                </div>

                <!-- TIMELINE -->
                <div class="rich-section-card">
                    <h2 class="section-title"><i class="fas fa-history"></i> ${ui.timeline || 'TIMELINE'}</h2>
                    <div class="timeline-list">
                        ${(data.timeline||[]).map(i=>`<div class="timeline-item" style="display:flex; gap:1.5rem; margin-bottom:1.5rem; align-items:center;">
                            <span class="timeline-time" style="background:#ff9800; color:#fff; padding:0.4rem 1.2rem; border-radius:12px; font-weight:800; font-size:1rem; min-width:80px; text-align:center;">${i.time}</span> 
                            <span class="timeline-desc" style="color:#333; font-weight:600; font-size:1.1rem;">${i.event}</span>
                        </div>`).join('')}
                    </div>
                </div>

                <!-- TRANSCRIPT -->
                <div class="transcript-dropdown-container">
                    <div class="transcript-header">
                        <h2 class="section-title" style="margin-bottom:0;"><i class="fas fa-file-alt"></i> ${ui.transcriptTitle || 'VIDEO TRANSCRIPT'}</h2>
                        <button class="download-transcript-btn" onclick="window.downloadTranscript()">
                            <i class="fas fa-download"></i> ${ui.download || 'DOWNLOAD .TXT'}
                        </button>
                    </div>
                    <div class="rich-section-card" style="margin-top:1.5rem; background:#fafafa; max-height:400px; overflow-y:auto; border: 1px inset #eee;">
                        <div style="white-space:pre-wrap; font-size:1.05rem; line-height:1.7;">${transcript}</div>
                    </div>
                </div>

                <div class="save-cta-card" id="save-cta-card" data-html2canvas-ignore="true" style="margin-top:4rem; text-align:center; padding:4rem; background:linear-gradient(135deg, #fff 0%, #fff7ed 100%); border-radius:40px; border:2px solid #ff9800;">
                    <h2 style="font-size:2rem; font-weight:900; color:#333; margin-bottom:1rem;">📓 ${ui.save || 'SAVE THIS ANALYSIS?'}</h2>
                    <p style="color:#666; margin-bottom:2rem;">${ui.saveDesc || 'Save it to find it anytime in your notes.'}</p>
                    <button class="platform-btn premium-orange-btn" style="display:block; margin: 0 auto 1rem auto; padding:1.5rem 4rem; font-size:1.4rem; border-radius:50px; box-shadow:0 15px 30px rgba(255,152,0,0.3); width: 100%; max-width: 400px;" onclick="window.saveAnalysisToSupabase()">📝 ${ui.saveBtn || 'SAVE TO NOTES'}</button>
                    <div style="display:flex; gap:1rem; justify-content:center; margin-top:1rem; flex-wrap:wrap;">
                        <button class="platform-btn" style="padding:1rem 2rem; border-radius:12px; background:#333; color:#fff;" onclick="window.downloadAnalysisJSON()">💾 DOWNLOAD AS JSON</button>
                        <button class="platform-btn" id="pdf-btn" style="padding:1rem 2rem; border-radius:12px; background:#444; color:#fff;" onclick="window.downloadAnalysisPDF()">📄 DOWNLOAD AS PDF</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    window.downloadAnalysisJSON = function() {
        if (!window._lastAnalysisData) return;
        var dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(window._lastAnalysisData, null, 2));
        var downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", (window._lastAnalysisData.title || "analysis").replace(/\s+/g, '_') + ".json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    window.downloadAnalysisPDF = function() {
        if (typeof html2pdf === 'undefined') {
            alert('PDF tool is loading, please try again in a second.');
            return;
        }

        var btn = document.getElementById('pdf-btn');
        if (btn) btn.innerText = '⌛ Generating PDF...';

        // Target summary-result strictly to avoid sidebar/navbar height issues causing blank pages
        var element = document.getElementById('summary-result');
        
        var opt = {
            margin:       [0.4, 0.4, 0.4, 0.4],
            filename:     (window._lastAnalysisData?.title || 'analysis').replace(/\s+/g, '_') + '.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true, letterRendering: true, scrollY: 0 },
            jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' },
            pagebreak:    { mode: ['css', 'legacy'], inside: 'avoid' }
        };

        // Inject temporary CSS for page breaks to direct html2pdf
        var style = document.createElement('style');
        style.innerHTML = '.rich-section-card, .chart-card { page-break-inside: avoid !important; }';
        document.head.appendChild(style);

        html2pdf().set(opt).from(element).save().then(() => {
            if (btn) btn.innerText = '📄 DOWNLOAD AS PDF';
            if (document.head.contains(style)) document.head.removeChild(style);
        }).catch(err => {
            console.error('PDF Generation Error:', err);
            if (btn) btn.innerText = 'Error!';
            if (document.head.contains(style)) document.head.removeChild(style);
        });
    };


    resultBox.innerHTML = html;

    // INITIALIZE INTERACTIVE COMPONENTS
    setTimeout(() => {
        window.initAnalysisCharts(data);
        if (data.flashcards && data.flashcards.length > 0) {
            window._currentCardIdx = 0;
            // No need to call navigate(0) as the HTML already template-strings the first card
        }
    }, 100);
};

/* FLASHCARD INTERACTIVITY */
window._currentCardIdx = 0;
window.flipFlashcard = function() {
    const inner = document.getElementById('flashcard-inner');
    if (inner) inner.classList.toggle('is-flipped');
};

window.navigateFlashcards = function(dir) {
    const data = window._lastAnalysisData;
    if (!data || !data.flashcards || data.flashcards.length === 0) return;
    
    // Ensure card is flipped back to front when moving
    const inner = document.getElementById('flashcard-inner');
    if (inner) inner.classList.remove('is-flipped');
    
    window._currentCardIdx += dir;
    if (window._currentCardIdx < 0) window._currentCardIdx = data.flashcards.length - 1;
    if (window._currentCardIdx >= data.flashcards.length) window._currentCardIdx = 0;

    const ui = data.ui || {};
    const card = data.flashcards[window._currentCardIdx];
    document.getElementById('flashcard-q').textContent = card.q;
    document.getElementById('flashcard-a').textContent = card.a;
    document.getElementById('card-counter').textContent = `${window._currentCardIdx + 1} / ${data.flashcards.length}`;
};

window.initAnalysisCharts = function(d) {
    if (!window.Chart) return;
    const primaryColor = '#ff9800';
    const gridColor = '#f0f0f0';
    const textColor = '#666666';

    const barColors = [
        '#ff8c00', // Clarity
        '#ffa726', // Poutavost
        '#ffbd45', // Praktičnost
        '#ffcc80', // Depth
        '#ffe0b2', // Objectivity
        '#fff3e0'  // Credibility
    ];

    Chart.defaults.color = textColor;
    Chart.defaults.font.family = 'Inter, sans-serif';

    var ctxP = document.getElementById('pieChart');
    if (ctxP) new Chart(ctxP, { 
        type: 'doughnut', 
        data: { 
            labels: d.pieData?.labels||["Evidence of Deception", "Timeline Analysis", "Financial Exploitation", "Influencer Critique"], 
            datasets: [{ 
                data: d.pieData?.data||[40,35,15,10], 
                backgroundColor:[primaryColor, '#ffa726', '#fb8c00', '#9e9e9e'],
                borderWidth: 0
            }] 
        },
        options: { cutout: '70%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, padding: 15, font: { weight: '700' } } } } }
    });

    var ctxR = document.getElementById('radarChart');
    if (ctxR) new Chart(ctxR, { 
        type: 'radar', 
        data: { 
            labels: d.radarData?.labels || (d.ui?.charts?.radarLabels || ["Theory", "Practice", "Visuals", "Motivation", "Density"]), 
            datasets: [{ 
                label: d.ui?.charts?.videoProfile || 'Profile', 
                data: d.radarData?.values||[8,9,7,8,6], 
                backgroundColor:'rgba(255,152,0,0.1)', 
                borderColor:primaryColor,
                pointBackgroundColor:primaryColor,
                pointBorderColor: '#fff',
                borderWidth: 3
            }] 
        },
        options: {
            scales: { r: { angleLines: { color: gridColor }, grid: { color: gridColor }, suggestedMin: 0, suggestedMax: 10, ticks: { display: false }, pointLabels: { font: { weight: '700', size: 11 } } } },
            plugins: { legend: { display: false } }
        }
    });

    var ctxL = document.getElementById('lineChart');
    if (ctxL) new Chart(ctxL, { 
        type: 'line', 
        data: { 
            labels: d.lineData?.labels||['M:00:10','M:05:00','M:10:00','M:15:00','M:20:00'], 
            datasets: [{ 
                label: d.ui?.charts?.importanceCurve || 'Importance', 
                data: d.lineData?.values||[2,5,8,4,9], 
                borderColor: primaryColor,
                backgroundColor: 'rgba(255,152,0,0.05)',
                pointBackgroundColor: '#fff',
                pointBorderColor: primaryColor,
                pointBorderWidth: 2,
                pointRadius: 4,
                fill: true,
                tension: 0.4
            }] 
        },
        options: { 
            responsive: true,
            maintainAspectRatio: false,
            scales: { 
                y: { display: true, grid: { color: gridColor }, ticks: { display: false } }, 
                x: { grid: { display: true, color: gridColor }, ticks: { font: { weight: '600' } } } 
            }, 
            plugins: { legend: { display: false } } 
        }
    });

    var ctxB = document.getElementById('barChart');
    if (ctxB) new Chart(ctxB, { 
        type: 'bar', 
        data: { 
            labels: d.barData?.labels || (d.ui?.charts?.barLabels || ["Clarity", "Engagement", "Practicality", "Depth", "Objectivity", "Credibility"]), 
            datasets: [{ 
                data: d.barData?.values||[95, 80, 90, 92, 85, 90], 
                backgroundColor: barColors,
                borderRadius: 12,
                borderWidth: 0
            }] 
        },
        options: { 
            responsive: true,
            maintainAspectRatio: false,
            scales: { 
                y: { beginAtZero: true, max: 100, ticks: { font: { weight: '700' } }, grid: { color: gridColor } },
                x: { ticks: { font: { weight: '700', size: 10 } }, grid: { display: false } }
            }, 
            plugins: { legend: { display: false } } 
        }
    });
};
