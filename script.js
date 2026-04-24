// Sentiment lexicon
const positive = ['love','great','amazing','excellent','wonderful','fantastic','awesome','outstanding','brilliant','superb','happy','joy','best','perfect','beautiful','incredible','impressive','delighted','pleased','thrilled','good','nice','better','excited','enjoy','enjoyed','gain','rally','bullish','growth','optimistic','profit','success','strong','improve','upgrade'];
const negative = ['terrible','awful','horrible','bad','worst','hate','disgusting','dreadful','poor','disappointing','angry','sad','fail','ugly','boring','annoying','frustrating','miserable','pathetic','useless','decline','bearish','loss','crash','fear','risk','debt','recession','downturn','bankruptcy','concerned','worried','drop','fell','weak'];

const textInput = document.getElementById('textInput');
const charCount = document.getElementById('charCount');
const analyzeBtn = document.getElementById('analyzeBtn');
const resultsContainer = document.getElementById('resultsContainer');

textInput.addEventListener('input', () => { charCount.textContent = textInput.value.length; });

// Sample buttons
document.querySelectorAll('.sample-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        textInput.value = btn.dataset.text;
        charCount.textContent = textInput.value.length;
    });
});

analyzeBtn.addEventListener('click', () => {
    const text = textInput.value.trim();
    if (!text) return;
    analyzeBtn.classList.add('loading');
    analyzeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Analyzing...';
    setTimeout(() => {
        const result = analyzeSentiment(text);
        displayResults(result, text);
        analyzeBtn.classList.remove('loading');
        analyzeBtn.innerHTML = '<i class="fas fa-magic"></i> Analyze Sentiment';
    }, 1500);
});

function analyzeSentiment(text) {
    const words = text.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
    let posScore = 0, negScore = 0;
    const foundPositive = [], foundNegative = [];
    words.forEach(w => {
        if (positive.includes(w)) { posScore++; foundPositive.push(w); }
        if (negative.includes(w)) { negScore++; foundNegative.push(w); }
    });
    const total = posScore + negScore || 1;
    const score = ((posScore - negScore) / total + 1) / 2;
    const confidence = Math.min(95, Math.max(55, Math.round((Math.abs(posScore - negScore) / total) * 100 + 50)));
    let sentiment = 'neutral';
    if (score > 0.6) sentiment = 'positive';
    else if (score < 0.4) sentiment = 'negative';

    const emotions = {
        joy: Math.round(posScore / total * 80 + Math.random() * 15),
        anger: Math.round(negScore / total * 70 + Math.random() * 10),
        surprise: Math.round(Math.random() * 40 + 10),
        sadness: Math.round(negScore / total * 50 + Math.random() * 15),
        fear: Math.round(negScore / total * 30 + Math.random() * 10)
    };
    if (sentiment === 'positive') { emotions.joy = Math.max(emotions.joy, 65); emotions.anger = Math.min(emotions.anger, 15); }
    if (sentiment === 'negative') { emotions.anger = Math.max(emotions.anger, 55); emotions.joy = Math.min(emotions.joy, 20); }

    const keywords = [...new Set([...foundPositive, ...foundNegative])].slice(0, 8);
    if (keywords.length < 4) {
        const common = words.filter(w => w.length > 4).slice(0, 6);
        common.forEach(w => { if (!keywords.includes(w) && keywords.length < 8) keywords.push(w); });
    }
    return { score, sentiment, confidence, emotions, keywords, words, text };
}

function displayResults(r, text) {
    resultsContainer.style.display = 'block';
    resultsContainer.scrollIntoView({ behavior: 'smooth' });

    // Gauge
    const canvas = document.getElementById('gaugeChart');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 220, 140);
    const cx = 110, cy = 120, radius = 80;
    // Background arc
    ctx.beginPath(); ctx.arc(cx, cy, radius, Math.PI, 0); ctx.lineWidth = 16; ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineCap = 'round'; ctx.stroke();
    // Colored arc
    const angle = Math.PI + r.score * Math.PI;
    const gradient = ctx.createLinearGradient(0, 0, 220, 0);
    gradient.addColorStop(0, '#f87171'); gradient.addColorStop(0.5, '#fbbf24'); gradient.addColorStop(1, '#34d399');
    ctx.beginPath(); ctx.arc(cx, cy, radius, Math.PI, angle); ctx.lineWidth = 16; ctx.strokeStyle = gradient; ctx.lineCap = 'round'; ctx.stroke();

    document.getElementById('gaugeLabel').textContent = Math.round(r.score * 100) + '%';
    const badge = document.getElementById('sentimentBadge');
    badge.textContent = r.sentiment === 'positive' ? '😊 Positive' : r.sentiment === 'negative' ? '😠 Negative' : '😐 Neutral';
    badge.className = 'sentiment-badge ' + r.sentiment;
    document.getElementById('confidenceText').textContent = `Confidence: ${r.confidence}%`;

    // Emotions
    const colors = { joy: '#34d399', anger: '#f87171', surprise: '#fbbf24', sadness: '#60a5fa', fear: '#a78bfa' };
    const emojis = { joy: '😊', anger: '😡', surprise: '😮', sadness: '😢', fear: '😨' };
    document.getElementById('emotionBars').innerHTML = Object.entries(r.emotions).map(([k, v]) => `
        <div class="emotion-bar-item">
            <div class="emotion-bar-label"><span>${emojis[k]} ${k.charAt(0).toUpperCase() + k.slice(1)}</span><span>${v}%</span></div>
            <div class="emotion-bar-track"><div class="emotion-bar-fill" style="width:${v}%;background:${colors[k]}"></div></div>
        </div>`).join('');

    // Keywords
    document.getElementById('keywordsCloud').innerHTML = r.keywords.map(k =>
        `<span class="keyword-tag" style="border-color:${positive.includes(k) ? '#34d399' : negative.includes(k) ? '#f87171' : 'var(--border)'};color:${positive.includes(k) ? '#34d399' : negative.includes(k) ? '#f87171' : 'var(--muted)'}">${k}</span>`
    ).join('');

    // Stats
    const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
    const avgWordLen = (r.words.reduce((a, w) => a + w.length, 0) / r.words.length).toFixed(1);
    document.getElementById('textStats').innerHTML = `
        <div class="stat-item"><span class="stat-num">${r.words.length}</span><span class="stat-lbl">Words</span></div>
        <div class="stat-item"><span class="stat-num">${sentences}</span><span class="stat-lbl">Sentences</span></div>
        <div class="stat-item"><span class="stat-num">${avgWordLen}</span><span class="stat-lbl">Avg Word Length</span></div>
        <div class="stat-item"><span class="stat-num">${text.length}</span><span class="stat-lbl">Characters</span></div>`;
}
