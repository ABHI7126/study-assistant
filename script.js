/* ============================================================
   StudyMate v2 — Full Application JavaScript
   AI PPT Generator + AI Quiz Generator + All Study Tools
   ============================================================ */

// ─── App State ────────────────────────────────────────────────
const state = {
  // Stats
  sessionsToday: 0, minutesFocused: 0, tasksDone: 0, cardsReviewed: 0,
  // Timer
  timerInterval: null, timerRunning: false, timerMode: 'focus',
  timerSeconds: 25 * 60, timerTotal: 25 * 60, sessionsCompleted: 0,
  durations: { focus: 25, short: 5, long: 15 },
  // Flashcards
  decks: [], activeDeck: 0, studyQueue: [], studyIndex: 0, cardFlipped: false,
  // Tasks
  tasks: [], taskFilter: 'all',
  // Notes
  notes: [], activeNoteId: null, noteAutoSaveTimeout: null,
  // AI Quiz
  aiQuizQuestions: [], aiQuizIndex: 0, aiQuizScore: 0,
  aiQuizTimerInterval: null, aiQuizTimeLeft: 30, aiQuizAnswered: false,
  aiQuizTopic: '', currentQuizResults: [],
  // PPT
  pptSlides: [], pptCurrentTheme: 'professional',
};

const quotes = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" },
  { text: "An investment in knowledge pays the best interest.", author: "Benjamin Franklin" },
  { text: "The beautiful thing about learning is that no one can take it away from you.", author: "B.B. King" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar" },
  { text: "The more that you read, the more things you will know.", author: "Dr. Seuss" },
  { text: "Education is the most powerful weapon you can use to change the world.", author: "Nelson Mandela" },
  { text: "Study hard what interests you the most in the most undisciplined, irreverent and original manner.", author: "Richard Feynman" },
  { text: "Learning never exhausts the mind.", author: "Leonardo da Vinci" },
];

// PPT theme configs for PptxGenJS and preview
const PPT_THEMES = {
  professional: { bg: '0F2A44', titleColor: 'D4A017', textColor: 'FFFFFF', accentColor: 'D4A017', previewClass: 'theme-professional' },
  academic:     { bg: '1B3A2F', titleColor: 'D4AF37', textColor: 'F5F0E8', accentColor: 'D4AF37', previewClass: 'theme-academic' },
  dark:         { bg: '0F1117', titleColor: 'A78BFA', textColor: 'E8EAF0', accentColor: 'A78BFA', previewClass: 'theme-dark' },
  vibrant:      { bg: '4C1D95', titleColor: 'FCD34D', textColor: 'FFFFFF', accentColor: 'FCD34D', previewClass: 'theme-vibrant' },
  minimal:      { bg: 'F8FAFC', titleColor: '1E40AF', textColor: '1E293B', accentColor: '1E40AF', previewClass: 'theme-minimal' },
};

// ─── Init ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadFromStorage();
  updateDateTime();
  setInterval(updateDateTime, 60000);
  renderDashboard();
  renderSessionDots();
  if (state.decks.length === 0) {
    state.decks.push({ name: 'General', cards: [] });
    saveToStorage();
  }
  renderDecks(); renderCards(); renderTaskList(); renderNotesList(); newQuote();
  document.getElementById('noteTitleInput').addEventListener('input', onNoteInput);
  document.getElementById('noteContentInput').addEventListener('input', onNoteInput);
  updateApiKeyStatus();
});

// ─── Storage ──────────────────────────────────────────────────
function saveToStorage() {
  const data = {
    sessionsToday: state.sessionsToday, minutesFocused: state.minutesFocused,
    tasksDone: state.tasksDone, cardsReviewed: state.cardsReviewed,
    sessionsCompleted: state.sessionsCompleted, decks: state.decks,
    tasks: state.tasks, notes: state.notes, durations: state.durations,
    savedDate: new Date().toDateString(),
  };
  localStorage.setItem('studymate_v2', JSON.stringify(data));
}
function loadFromStorage() {
  const raw = localStorage.getItem('studymate_v2');
  if (!raw) return;
  const data = JSON.parse(raw);
  const today = new Date().toDateString();
  if (data.savedDate === today) {
    state.sessionsToday = data.sessionsToday || 0;
    state.minutesFocused = data.minutesFocused || 0;
    state.tasksDone = data.tasksDone || 0;
    state.cardsReviewed = data.cardsReviewed || 0;
    state.sessionsCompleted = data.sessionsCompleted || 0;
  }
  state.decks = data.decks || [];
  state.tasks = data.tasks || [];
  state.notes = data.notes || [];
  state.durations = data.durations || { focus: 25, short: 5, long: 15 };
  document.getElementById('focusDuration').value = state.durations.focus;
  document.getElementById('shortBreakDuration').value = state.durations.short;
  document.getElementById('longBreakDuration').value = state.durations.long;
  state.timerSeconds = state.durations.focus * 60;
  state.timerTotal = state.timerSeconds;
  updateTimerDisplay();
}

// ─── API Key ─────────────────────────────────────────────────
function getApiKey() { return localStorage.getItem('gemini_api_key') || ''; }
function saveApiKey() {
  const key = document.getElementById('apiKeyInput').value.trim();
  if (!key) { showToast('⚠️ Please enter an API key'); return; }
  localStorage.setItem('gemini_api_key', key);
  document.getElementById('apiKeyInput').value = '';
  updateApiKeyStatus();
  showToast('✅ API key saved! AI features are now active.');
}
function clearApiKey() {
  localStorage.removeItem('gemini_api_key');
  document.getElementById('apiKeyInput').value = '';
  updateApiKeyStatus();
  showToast('🗑️ API key cleared.');
}
function updateApiKeyStatus() {
  const hasKey = !!getApiKey();
  const dot = document.querySelector('.status-dot');
  const statusEl = document.getElementById('apiKeyStatus');
  if (dot) { dot.className = 'status-dot' + (hasKey ? ' active' : ''); }
  if (statusEl) statusEl.innerHTML = `<span class="status-dot ${hasKey ? 'active' : ''}"></span> ${hasKey ? '🟢 Key set & active' : 'Not set'}`;
}
function checkApiKey(warnElId) {
  const key = getApiKey();
  const warnEl = document.getElementById(warnElId);
  if (!key) {
    if (warnEl) warnEl.style.display = 'flex';
    return false;
  }
  if (warnEl) warnEl.style.display = 'none';
  return true;
}
function clearAllData() {
  if (!confirm('Delete all tasks, notes, flashcards, and stats? This cannot be undone.')) return;
  localStorage.removeItem('studymate_v2');
  location.reload();
}
function toggleThemeFromSettings() {
  toggleTheme();
}

// ─── Gemini API Call ─────────────────────────────────────────
async function callGemini(prompt) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('No API key set');
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 4096 },
      }),
    }
  );
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.error?.message || `API error ${response.status}`);
  }
  const data = await response.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

// Robust JSON extractor from AI responses
function extractJSON(text) {
  // Try direct parse
  try { return JSON.parse(text); } catch(e) {}
  // Find JSON array
  const arrMatch = text.match(/\[[\s\S]*\]/);
  if (arrMatch) { try { return JSON.parse(arrMatch[0]); } catch(e) {} }
  // Find JSON object
  const objMatch = text.match(/\{[\s\S]*\}/);
  if (objMatch) { try { return JSON.parse(objMatch[0]); } catch(e) {} }
  // Strip code fences
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) { try { return JSON.parse(fenceMatch[1].trim()); } catch(e) {} }
  throw new Error('Could not parse AI response as JSON');
}

// ─── Navigation ───────────────────────────────────────────────
function switchTab(tab) {
  document.querySelectorAll('.tab-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
  const section = document.getElementById('tab-' + tab);
  if (section) section.classList.add('active');
  const navBtn = document.querySelector(`[data-tab="${tab}"]`);
  if (navBtn) navBtn.classList.add('active');
  if (window.innerWidth <= 900) {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('active');
  }
  if (tab === 'dashboard') renderDashboard();
  if (tab === 'flashcards') { renderDecks(); renderCards(); exitStudyMode(); }
  if (tab === 'tasks') renderTaskList();
  if (tab === 'notes') renderNotesList();
  if (tab === 'ppt') checkApiKey('pptApiWarning');
  if (tab === 'aiquiz') { checkApiKey('quizApiWarning'); resetAiQuiz(); }
  if (tab === 'settings') { updateApiKeyStatus(); }
}
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
  document.getElementById('overlay').classList.toggle('active');
}

// ─── Date & Greeting ─────────────────────────────────────────
function updateDateTime() {
  const now = new Date();
  const h = now.getHours();
  const greet = h < 12 ? 'Morning ☀️' : h < 17 ? 'Afternoon 🌤️' : h < 21 ? 'Evening 🌆' : 'Night 🌙';
  const el = document.getElementById('greeting');
  if (el) el.textContent = greet;
  const dateStr = now.toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
  const hd = document.getElementById('headerDate');
  if (hd) hd.innerHTML = `📅 ${dateStr}<br>🕐 ${timeStr}`;
  const md = document.getElementById('mobileDate');
  if (md) md.textContent = timeStr;
  const sub = document.getElementById('dateDisplay');
  if (sub) sub.textContent = `${dateStr} · Let's make today count!`;
}

// ─── Dashboard ────────────────────────────────────────────────
function renderDashboard() {
  document.getElementById('stat-sessions').textContent = state.sessionsToday;
  document.getElementById('stat-minutes').textContent = state.minutesFocused;
  document.getElementById('stat-tasks').textContent = state.tasksDone;
  document.getElementById('stat-cards').textContent = state.cardsReviewed;
  const container = document.getElementById('dashboard-tasks-preview');
  const pending = state.tasks.filter(t => !t.done).slice(0, 4);
  if (pending.length === 0) {
    container.innerHTML = `<div class="empty-state small"><span>📋</span><p>No tasks yet — add some in the Tasks tab!</p></div>`;
    return;
  }
  container.innerHTML = pending.map(t => `
    <div class="task-item" style="margin-bottom:8px">
      <div class="task-checkbox ${t.done ? 'checked' : ''}">${t.done ? '✓' : ''}</div>
      <span class="task-text">${escHtml(t.text)}</span>
      <span class="priority-badge ${t.priority}">${priorityLabel(t.priority)}</span>
    </div>
  `).join('');
}
function newQuote() {
  const q = quotes[Math.floor(Math.random() * quotes.length)];
  document.getElementById('quoteText').textContent = `"${q.text}"`;
  document.getElementById('quoteAuthor').textContent = `— ${q.author}`;
}

// ─── Theme ───────────────────────────────────────────────────
let isDark = true;
function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle('light-mode', !isDark);
  document.getElementById('themeIcon').textContent = isDark ? '🌙' : '☀️';
  document.getElementById('themeLabel').textContent = isDark ? 'Dark Mode' : 'Light Mode';
  const dmToggle = document.getElementById('darkModeToggle');
  if (dmToggle) dmToggle.checked = isDark;
}

// ╔══════════════════════════════════════════════════════════════
// ║  AI PPT GENERATOR
// ╚══════════════════════════════════════════════════════════════
async function generatePPT() {
  if (!checkApiKey('pptApiWarning')) return;
  const topic = document.getElementById('pptTopic').value.trim();
  if (!topic) { showToast('⚠️ Please enter a topic!'); document.getElementById('pptTopic').focus(); return; }
  const slideCount = parseInt(document.getElementById('pptSlideCount').value) || 8;
  const theme = document.getElementById('pptTheme').value;
  const detail = document.getElementById('pptDetail').value;
  const audience = document.getElementById('pptAudience').value;

  state.pptCurrentTheme = theme;

  // Show loading
  document.getElementById('pptGenerateBtn').disabled = true;
  document.getElementById('pptLoading').style.display = 'flex';
  document.getElementById('pptPreview').style.display = 'none';

  const loadingSteps = [
    'Analyzing topic...', 'Researching key concepts...', 'Structuring slides...',
    'Writing content...', 'Adding details...', 'Finalizing presentation...'
  ];
  let stepIdx = 0;
  const stepInterval = setInterval(() => {
    document.getElementById('pptLoadingStep').textContent = loadingSteps[stepIdx % loadingSteps.length];
    stepIdx++;
  }, 2500);

  const prompt = `Create a ${slideCount}-slide educational presentation about "${topic}" for ${audience}.
Detail level: ${detail}.

Return ONLY a valid JSON array with NO markdown formatting, NO backticks, NO code fences. Pure JSON only.
Each slide must follow one of these types:

For title slide (exactly 1, first slide):
{"type":"title","title":"Main Title Here","subtitle":"A compelling subtitle","presenter":"AI-Generated by StudyMate"}

For overview slide (exactly 1, second slide):
{"type":"overview","title":"What We'll Cover","points":["Point 1","Point 2","Point 3","Point 4"]}

For content slides (${slideCount - 3} slides, varied types):
{"type":"content","title":"Slide Title","points":["Key point 1 (detailed)","Key point 2 (detailed)","Key point 3 (detailed)"]}

For definition/term slides (optional variation):
{"type":"definition","title":"Key Term or Concept","term":"The Term","definition":"Full definition with context"}

For summary slide (exactly 1, last slide):
{"type":"summary","title":"Key Takeaways","points":["Takeaway 1","Takeaway 2","Takeaway 3","Takeaway 4"]}

Make content educational, accurate, and appropriate. Use specific facts, dates, names where relevant. Total: ${slideCount} slides.`;

  try {
    const raw = await callGemini(prompt);
    const slides = extractJSON(raw);
    clearInterval(stepInterval);
    state.pptSlides = slides;
    renderPPTPreview(slides, topic, theme, slideCount);
    showToast('✅ Presentation generated! Preview below.');
  } catch (err) {
    clearInterval(stepInterval);
    console.error('PPT generation error:', err);
    showToast(`❌ Error: ${err.message || 'Generation failed. Check your API key.'}`);
  } finally {
    document.getElementById('pptGenerateBtn').disabled = false;
    document.getElementById('pptLoading').style.display = 'none';
  }
}

function renderPPTPreview(slides, topic, theme, count) {
  const themeClass = PPT_THEMES[theme]?.previewClass || 'theme-professional';
  const container = document.getElementById('pptSlidesContainer');

  container.innerHTML = slides.map((slide, i) => {
    let innerHTML = '';
    if (slide.type === 'title') {
      innerHTML = `
        <div class="slide-label">Title Slide</div>
        <div class="slide-title" style="font-size:clamp(0.8rem,2.5vw,1.4rem)">${escHtml(slide.title)}</div>
        <div class="slide-subtitle" style="font-size:clamp(0.55rem,1.5vw,0.85rem); margin-top:4%">${escHtml(slide.subtitle || '')}</div>
        <div class="slide-presenter">${escHtml(slide.presenter || 'StudyMate AI')}</div>`;
    } else if (slide.type === 'overview') {
      innerHTML = `
        <div class="slide-label">Overview</div>
        <div class="slide-title" style="font-size:clamp(0.7rem,2vw,1.1rem); margin-bottom:4%">${escHtml(slide.title)}</div>
        <ul class="slide-bullets" style="font-size:clamp(0.45rem,1.3vw,0.72rem)">
          ${(slide.points||[]).map((p,j) => `<li><span style="opacity:0.6; margin-right:4%">${j+1}.</span>${escHtml(p)}</li>`).join('')}
        </ul>`;
    } else if (slide.type === 'content') {
      innerHTML = `
        <div class="slide-label">Content</div>
        <div class="slide-title" style="font-size:clamp(0.65rem,1.8vw,1rem); margin-bottom:4%">${escHtml(slide.title)}</div>
        <ul class="slide-bullets" style="font-size:clamp(0.42rem,1.2vw,0.68rem)">
          ${(slide.points||[]).map(p => `<li>${escHtml(p)}</li>`).join('')}
        </ul>`;
    } else if (slide.type === 'definition') {
      innerHTML = `
        <div class="slide-label">Definition</div>
        <div class="slide-title" style="font-size:clamp(0.65rem,1.8vw,1rem); margin-bottom:3%">${escHtml(slide.title)}</div>
        <div style="font-size:clamp(0.55rem,1.5vw,0.78rem); font-weight:700; opacity:0.9; margin-bottom:3%">${escHtml(slide.term||'')}</div>
        <div style="font-size:clamp(0.42rem,1.2vw,0.68rem); opacity:0.8; line-height:1.5">${escHtml(slide.definition||'')}</div>`;
    } else if (slide.type === 'summary') {
      innerHTML = `
        <div class="slide-label">Summary</div>
        <div class="slide-title" style="font-size:clamp(0.65rem,1.8vw,1rem); margin-bottom:4%">${escHtml(slide.title)}</div>
        <ul class="slide-bullets" style="font-size:clamp(0.42rem,1.2vw,0.68rem)">
          ${(slide.points||[]).map(p => `<li>✦ ${escHtml(p)}</li>`).join('')}
        </ul>`;
    } else {
      innerHTML = `<div class="slide-title" style="font-size:clamp(0.65rem,1.8vw,1rem)">${escHtml(slide.title||'')}</div>`;
    }
    return `
      <div class="ppt-slide ${themeClass}">
        <div class="slide-number">${i + 1} / ${slides.length}</div>
        <div class="slide-inner">${innerHTML}</div>
      </div>`;
  }).join('');

  document.getElementById('pptPreviewTitle').textContent = `📊 ${topic}`;
  document.getElementById('pptSlideCountLabel').textContent = `${slides.length} slides · ${PPT_THEMES[theme]?.previewClass?.replace('theme-','') || theme} theme`;
  document.getElementById('pptPreview').style.display = 'block';
  document.getElementById('pptPreview').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function downloadPPT() {
  if (!state.pptSlides.length) { showToast('⚠️ Generate a presentation first!'); return; }
  const theme = PPT_THEMES[state.pptCurrentTheme] || PPT_THEMES.professional;
  const topic = document.getElementById('pptTopic').value.trim() || 'Presentation';

  try {
    const pptx = new PptxGenJS();
    pptx.layout = 'LAYOUT_WIDE';
    pptx.title = topic;
    pptx.subject = `StudyMate AI Presentation on ${topic}`;
    pptx.author = 'StudyMate AI';

    state.pptSlides.forEach((slide, idx) => {
      const s = pptx.addSlide();
      s.background = { color: theme.bg };

      // Slide number (bottom right)
      s.addText(`${idx + 1}`, {
        x: 9.2, y: 6.9, w: 0.5, h: 0.2,
        fontSize: 9, color: theme.titleColor, align: 'right', opacity: 0.5,
      });

      if (slide.type === 'title') {
        s.addText(slide.title || topic, {
          x: 0.8, y: 1.6, w: 8.4, h: 1.6,
          fontSize: 40, bold: true, color: theme.titleColor, fontFace: 'Calibri', align: 'center',
        });
        s.addText(slide.subtitle || '', {
          x: 0.8, y: 3.4, w: 8.4, h: 0.8,
          fontSize: 20, color: theme.textColor, fontFace: 'Calibri', align: 'center', opacity: 0.85,
        });
        s.addText(slide.presenter || 'Generated by StudyMate AI', {
          x: 0.8, y: 6.0, w: 8.4, h: 0.4,
          fontSize: 11, color: theme.textColor, fontFace: 'Calibri', align: 'center', opacity: 0.5,
        });
        // Accent line
        s.addShape(pptx.ShapeType.rect, {
          x: 3.5, y: 3.1, w: 3, h: 0.06,
          fill: { color: theme.accentColor },
          line: { color: theme.accentColor },
        });
      } else if (slide.type === 'overview') {
        s.addText(slide.title || 'Overview', {
          x: 0.5, y: 0.3, w: 9, h: 0.8,
          fontSize: 28, bold: true, color: theme.titleColor, fontFace: 'Calibri',
        });
        s.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.05, w: 9, h: 0.05, fill: { color: theme.accentColor }, line: { color: theme.accentColor } });
        (slide.points || []).forEach((pt, i) => {
          s.addText(`${i + 1}.  ${pt}`, {
            x: 0.7, y: 1.4 + i * 0.9, w: 8.6, h: 0.7,
            fontSize: 18, color: theme.textColor, fontFace: 'Calibri', opacity: 0.9,
          });
        });
      } else if (slide.type === 'content') {
        s.addText(slide.title || '', {
          x: 0.5, y: 0.3, w: 9, h: 0.8,
          fontSize: 28, bold: true, color: theme.titleColor, fontFace: 'Calibri',
        });
        s.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.05, w: 9, h: 0.05, fill: { color: theme.accentColor }, line: { color: theme.accentColor } });
        const bullets = (slide.points || []).map(pt => ({ text: pt, options: { bullet: { type: 'bullet', code: '25B8' }, paraSpaceAfter: 6 } }));
        s.addText(bullets, {
          x: 0.7, y: 1.3, w: 8.6, h: 5.0,
          fontSize: 17, color: theme.textColor, fontFace: 'Calibri',
          valign: 'top', lineSpacingMultiple: 1.5,
        });
      } else if (slide.type === 'definition') {
        s.addText(slide.title || '', {
          x: 0.5, y: 0.3, w: 9, h: 0.8,
          fontSize: 26, bold: true, color: theme.titleColor, fontFace: 'Calibri',
        });
        s.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.05, w: 9, h: 0.05, fill: { color: theme.accentColor }, line: { color: theme.accentColor } });
        s.addText(slide.term || '', {
          x: 0.7, y: 1.4, w: 8.6, h: 0.7,
          fontSize: 22, bold: true, color: theme.accentColor, fontFace: 'Calibri',
        });
        s.addText(slide.definition || '', {
          x: 0.7, y: 2.3, w: 8.6, h: 4.0,
          fontSize: 17, color: theme.textColor, fontFace: 'Calibri', valign: 'top', lineSpacingMultiple: 1.5,
        });
      } else if (slide.type === 'summary') {
        s.addText(slide.title || 'Summary', {
          x: 0.5, y: 0.3, w: 9, h: 0.8,
          fontSize: 28, bold: true, color: theme.titleColor, fontFace: 'Calibri',
        });
        s.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.05, w: 9, h: 0.05, fill: { color: theme.accentColor }, line: { color: theme.accentColor } });
        (slide.points || []).forEach((pt, i) => {
          s.addShape(pptx.ShapeType.rect, { x: 0.5, y: 1.4 + i * 1.1, w: 0.08, h: 0.5, fill: { color: theme.accentColor }, line: { color: theme.accentColor } });
          s.addText(pt, {
            x: 0.8, y: 1.4 + i * 1.1, w: 8.5, h: 0.7,
            fontSize: 17, color: theme.textColor, fontFace: 'Calibri',
          });
        });
      }
    });

    await pptx.writeFile({ fileName: `${topic.replace(/[^a-z0-9]/gi,'_')}_StudyMate.pptx` });
    showToast('✅ Presentation downloaded!');
  } catch (err) {
    console.error('PPT download error:', err);
    showToast('❌ Download failed: ' + err.message);
  }
}

// ╔══════════════════════════════════════════════════════════════
// ║  AI QUIZ GENERATOR
// ╚══════════════════════════════════════════════════════════════
async function generateTopicQuiz() {
  if (!checkApiKey('quizApiWarning')) return;
  const topic = document.getElementById('aiQuizTopic').value.trim();
  if (!topic) { showToast('⚠️ Please enter a topic!'); document.getElementById('aiQuizTopic').focus(); return; }

  const count = parseInt(document.getElementById('aiQuizCount').value) || 10;
  const difficulty = document.getElementById('aiQuizDifficulty').value;
  const type = document.getElementById('aiQuizType').value;
  const timePerQ = parseInt(document.getElementById('aiQuizTimePerQ').value);

  state.aiQuizTopic = topic;

  document.getElementById('aiQuizSetup').style.display = 'none';
  document.getElementById('aiQuizLoading').style.display = 'flex';
  document.getElementById('aiQuizActive').style.display = 'none';
  document.getElementById('aiQuizResult').style.display = 'none';

  const typeInstructions = type === 'truefalse'
    ? 'Generate True/False questions. Each must have exactly 2 options: ["True", "False"].'
    : type === 'mixed'
    ? 'Mix MCQ (4 options) and True/False (2 options: ["True","False"]) questions equally.'
    : 'Generate Multiple Choice questions with exactly 4 options each.';

  const prompt = `Generate ${count} quiz questions about "${topic}" at ${difficulty} difficulty level.

${typeInstructions}

Return ONLY a valid JSON array. NO markdown, NO backticks, NO code fences, NO explanation. Pure JSON only:
[
  {
    "question": "Full question text here?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correct": "Option A",
    "explanation": "Brief explanation of why this answer is correct (1-2 sentences)."
  }
]

Rules:
- Questions must be educational, accurate, and specific to "${topic}"
- Mix factual, conceptual, and application questions
- Vary difficulty within ${difficulty} range
- Explanations should be informative and educational
- Return exactly ${count} questions`;

  try {
    const raw = await callGemini(prompt);
    const questions = extractJSON(raw);
    if (!Array.isArray(questions) || questions.length === 0) throw new Error('Invalid questions format');

    state.aiQuizQuestions = questions;
    state.aiQuizIndex = 0;
    state.aiQuizScore = 0;
    state.currentQuizResults = [];
    state.aiQuizTimePerQ = timePerQ;

    document.getElementById('aiQuizLoading').style.display = 'none';
    document.getElementById('aiQuizActive').style.display = 'block';
    document.getElementById('aiQuizTopicLabel').textContent = `Topic: ${topic}`;
    showAiQuizQuestion();
    showToast(`🧠 ${questions.length} questions generated for "${topic}"!`);
  } catch (err) {
    console.error('Quiz generation error:', err);
    document.getElementById('aiQuizLoading').style.display = 'none';
    document.getElementById('aiQuizSetup').style.display = 'block';
    showToast(`❌ Error: ${err.message || 'Failed. Check your API key.'}`);
  }
}

function showAiQuizQuestion() {
  const q = state.aiQuizQuestions[state.aiQuizIndex];
  const total = state.aiQuizQuestions.length;
  state.aiQuizAnswered = false;

  document.getElementById('aiQuizProgressText').textContent = `Question ${state.aiQuizIndex + 1} of ${total}`;
  document.getElementById('aiQuizProgressFill').style.width = `${(state.aiQuizIndex / total) * 100}%`;
  document.getElementById('aiQuizQNumber').textContent = `Q${state.aiQuizIndex + 1}`;
  document.getElementById('aiQuizQuestion').textContent = q.question;
  document.getElementById('aiQuizExplanation').style.display = 'none';

  // Timer
  clearInterval(state.aiQuizTimerInterval);
  const timerEl = document.getElementById('aiQuizTimer');
  timerEl.classList.remove('danger');

  if (state.aiQuizTimePerQ > 0) {
    state.aiQuizTimeLeft = state.aiQuizTimePerQ;
    timerEl.textContent = `${state.aiQuizTimeLeft}s`;
    timerEl.style.display = 'block';
    state.aiQuizTimerInterval = setInterval(() => {
      state.aiQuizTimeLeft--;
      timerEl.textContent = `${state.aiQuizTimeLeft}s`;
      if (state.aiQuizTimeLeft <= 10) timerEl.classList.add('danger');
      if (state.aiQuizTimeLeft <= 0) {
        clearInterval(state.aiQuizTimerInterval);
        if (!state.aiQuizAnswered) handleAiAnswer(null, q);
      }
    }, 1000);
  } else {
    timerEl.style.display = 'none';
  }

  // Options
  const letters = ['A', 'B', 'C', 'D', 'E'];
  document.getElementById('aiQuizOptions').innerHTML = (q.options || []).map((opt, i) => `
    <button class="quiz-option" onclick="handleAiAnswer('${escAttr(opt)}', null)" id="opt-${i}">
      <span class="option-letter">${letters[i]}</span>
      ${escHtml(opt)}
    </button>
  `).join('');
}

function handleAiAnswer(selected, qForced) {
  if (state.aiQuizAnswered) return;
  state.aiQuizAnswered = true;
  clearInterval(state.aiQuizTimerInterval);

  const q = qForced || state.aiQuizQuestions[state.aiQuizIndex];
  const isCorrect = selected !== null && selected === q.correct;
  if (isCorrect) state.aiQuizScore++;

  state.currentQuizResults.push({ question: q.question, correct: q.correct, selected, isCorrect, explanation: q.explanation });

  // Highlight options
  document.querySelectorAll('.quiz-option').forEach(btn => {
    btn.disabled = true;
    const optText = btn.textContent.trim().substring(1).trim(); // remove letter prefix
    if (optText === q.correct || btn.textContent.includes(q.correct)) btn.classList.add('correct');
    else if (selected && btn.textContent.includes(selected) && !isCorrect) btn.classList.add('wrong');
  });

  // Show explanation
  const expEl = document.getElementById('aiQuizExplanation');
  expEl.textContent = `💡 ${q.explanation || 'See answer highlighted above.'}`;
  expEl.style.display = 'block';

  setTimeout(() => {
    state.aiQuizIndex++;
    if (state.aiQuizIndex >= state.aiQuizQuestions.length) {
      showAiQuizResult();
    } else {
      showAiQuizQuestion();
    }
  }, 2000);
}

function showAiQuizResult() {
  clearInterval(state.aiQuizTimerInterval);
  document.getElementById('aiQuizActive').style.display = 'none';
  document.getElementById('aiQuizResult').style.display = 'block';

  const total = state.aiQuizQuestions.length;
  const score = state.aiQuizScore;
  const wrong = total - score;
  const pct = Math.round((score / total) * 100);

  const emoji = pct >= 90 ? '🏆' : pct >= 75 ? '🎉' : pct >= 60 ? '👍' : pct >= 40 ? '📚' : '💪';
  const msg = pct >= 90 ? 'Outstanding! You\'ve mastered this topic!' : pct >= 75 ? 'Great job! Excellent understanding!' : pct >= 60 ? 'Good work! A bit more review will help.' : pct >= 40 ? 'Keep studying — you\'re getting there!' : 'Don\'t give up! Review the material and try again.';

  document.getElementById('aiQuizResultEmoji').textContent = emoji;
  document.getElementById('aiQuizResultTitle').textContent = `Quiz on "${state.aiQuizTopic}" Complete!`;
  document.getElementById('aiQuizScore').textContent = `${score}/${total}`;
  document.getElementById('aiQuizResultMsg').textContent = `${msg} (${pct}%)`;
  document.getElementById('correctCount').textContent = score;
  document.getElementById('wrongCount').textContent = wrong;
  document.getElementById('pctCount').textContent = `${pct}%`;

  document.getElementById('aiQuizBreakdown').innerHTML = state.currentQuizResults.map((r, i) => `
    <div style="margin-bottom:8px; padding:8px 10px; border-radius:6px; background:${r.isCorrect ? 'rgba(13,148,136,0.1)' : 'rgba(220,38,38,0.08)'}; border-left:3px solid ${r.isCorrect ? '#0d9488' : '#dc2626'}">
      <div style="font-weight:600; color:${r.isCorrect ? '#5eead4' : '#f87171'}; margin-bottom:2px;">
        ${r.isCorrect ? '✓ Correct' : '✗ Wrong'} · Q${i + 1}
      </div>
      <div style="color:var(--text); margin-bottom:2px;">${escHtml(r.question.substring(0, 80))}${r.question.length > 80 ? '...' : ''}</div>
      ${!r.isCorrect ? `<div style="font-size:0.75rem; color:#5eead4;">✓ Correct: ${escHtml(r.correct)}</div>` : ''}
      <div style="font-size:0.72rem; color:var(--text-muted); margin-top:3px;">${escHtml(r.explanation || '')}</div>
    </div>
  `).join('');

  state.cardsReviewed += total;
  saveToStorage();
}

function retakeQuiz() {
  // Same questions, reshuffled
  state.aiQuizQuestions = [...state.aiQuizQuestions].sort(() => Math.random() - 0.5);
  state.aiQuizIndex = 0;
  state.aiQuizScore = 0;
  state.currentQuizResults = [];
  document.getElementById('aiQuizResult').style.display = 'none';
  document.getElementById('aiQuizActive').style.display = 'block';
  showAiQuizQuestion();
}

function resetAiQuiz() {
  clearInterval(state.aiQuizTimerInterval);
  document.getElementById('aiQuizSetup').style.display = 'block';
  document.getElementById('aiQuizLoading').style.display = 'none';
  document.getElementById('aiQuizActive').style.display = 'none';
  document.getElementById('aiQuizResult').style.display = 'none';
}

function endQuizEarly() {
  clearInterval(state.aiQuizTimerInterval);
  showAiQuizResult();
}

// ╔══════════════════════════════════════════════════════════════
// ║  POMODORO TIMER
// ╚══════════════════════════════════════════════════════════════
function setTimerMode(mode) {
  if (state.timerRunning) return;
  state.timerMode = mode;
  document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
  document.getElementById('mode-' + mode).classList.add('active');
  const durMap = { focus: state.durations.focus, short: state.durations.short, long: state.durations.long };
  const labelMap = { focus: 'Focus Time 🧠', short: 'Short Break ☕', long: 'Long Break 🌿' };
  state.timerSeconds = durMap[mode] * 60;
  state.timerTotal = state.timerSeconds;
  document.getElementById('timerModeLabel').textContent = labelMap[mode];
  updateTimerDisplay(); updateTimerRing();
}
function toggleTimer() { state.timerRunning ? pauseTimer() : startTimer(); }
function startTimer() {
  state.timerRunning = true;
  document.getElementById('startStopBtn').textContent = '⏸ Pause';
  state.timerInterval = setInterval(() => {
    state.timerSeconds--;
    updateTimerDisplay(); updateTimerRing();
    if (state.timerSeconds <= 0) { clearInterval(state.timerInterval); state.timerRunning = false; onTimerComplete(); }
  }, 1000);
}
function pauseTimer() {
  clearInterval(state.timerInterval); state.timerRunning = false;
  document.getElementById('startStopBtn').textContent = '▶ Resume';
}
function resetTimer() {
  clearInterval(state.timerInterval); state.timerRunning = false;
  const durMap = { focus: state.durations.focus, short: state.durations.short, long: state.durations.long };
  state.timerSeconds = durMap[state.timerMode] * 60;
  state.timerTotal = state.timerSeconds;
  document.getElementById('startStopBtn').textContent = '▶ Start';
  updateTimerDisplay(); updateTimerRing();
}
function skipTimer() {
  clearInterval(state.timerInterval); state.timerRunning = false;
  document.getElementById('startStopBtn').textContent = '▶ Start';
  setTimerMode(state.timerMode === 'focus' ? 'short' : 'focus');
}
function onTimerComplete() {
  document.getElementById('startStopBtn').textContent = '▶ Start';
  if (state.timerMode === 'focus') {
    state.sessionsCompleted++;
    state.sessionsToday++;
    state.minutesFocused += state.durations.focus;
    saveToStorage();
    renderSessionDots();
    showToast('🎉 Focus session complete! Take a break.');
    if (document.getElementById('soundToggle').checked) playBeep();
    setTimeout(() => setTimerMode(state.sessionsCompleted % 4 === 0 ? 'long' : 'short'), 800);
  } else {
    showToast('⏰ Break over! Ready to focus again?');
    if (document.getElementById('soundToggle').checked) playBeep();
    setTimeout(() => setTimerMode('focus'), 800);
  }
}
function updateTimerDisplay() {
  const m = Math.floor(state.timerSeconds / 60).toString().padStart(2, '0');
  const s = (state.timerSeconds % 60).toString().padStart(2, '0');
  const el = document.getElementById('timerDisplay');
  if (el) el.textContent = `${m}:${s}`;
  document.title = `${m}:${s} — StudyMate`;
}
function updateTimerRing() {
  const el = document.getElementById('timerProgress');
  if (!el) return;
  const circumference = 2 * Math.PI * 90;
  el.setAttribute('stroke-dashoffset', circumference * (1 - state.timerSeconds / state.timerTotal));
  el.setAttribute('stroke', { focus: '#7c3aed', short: '#0d9488', long: '#16a34a' }[state.timerMode]);
}
function renderSessionDots() {
  const c = document.getElementById('sessionDots');
  if (!c) return;
  c.innerHTML = Array.from({ length: 4 }, (_, i) =>
    `<div class="session-dot${i < (state.sessionsCompleted % 4 || (state.sessionsCompleted > 0 && state.sessionsCompleted % 4 === 0 ? 4 : 0)) ? ' done' : ''}"></div>`
  ).join('');
}
function updateDurations() {
  state.durations.focus = parseInt(document.getElementById('focusDuration').value) || 25;
  state.durations.short = parseInt(document.getElementById('shortBreakDuration').value) || 5;
  state.durations.long = parseInt(document.getElementById('longBreakDuration').value) || 15;
  saveToStorage();
  if (!state.timerRunning) resetTimer();
}
function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain); gain.connect(ctx.destination);
    osc.frequency.value = 880; osc.type = 'sine';
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
    osc.start(ctx.currentTime); osc.stop(ctx.currentTime + 1.2);
  } catch(e) {}
}

// ╔══════════════════════════════════════════════════════════════
// ║  FLASHCARDS
// ╚══════════════════════════════════════════════════════════════
function renderDecks() {
  const c = document.getElementById('deckTabs');
  c.innerHTML = state.decks.map((d, i) => `<button class="deck-tab${i===state.activeDeck?' active':''}" onclick="selectDeck(${i})">${escHtml(d.name)} (${d.cards.length})</button>`).join('');
}
function selectDeck(i) { state.activeDeck = i; exitStudyMode(); renderDecks(); renderCards(); }
function addDeck() {
  const name = prompt('Enter deck name:');
  if (!name?.trim()) return;
  state.decks.push({ name: name.trim(), cards: [] });
  state.activeDeck = state.decks.length - 1;
  saveToStorage(); renderDecks(); renderCards();
}
function showCardForm() {
  document.getElementById('cardForm').style.display = 'block';
  document.getElementById('cardFront').value = '';
  document.getElementById('cardBack').value = '';
  document.getElementById('cardFront').focus();
}
function hideCardForm() { document.getElementById('cardForm').style.display = 'none'; }
function saveCard() {
  const front = document.getElementById('cardFront').value.trim();
  const back = document.getElementById('cardBack').value.trim();
  if (!front || !back) { showToast('⚠️ Both sides required!'); return; }
  state.decks[state.activeDeck].cards.push({ front, back, id: Date.now() });
  saveToStorage(); hideCardForm(); renderDecks(); renderCards(); showToast('✅ Card added!');
}
function deleteCard(di, id) {
  state.decks[di].cards = state.decks[di].cards.filter(c => c.id !== id);
  saveToStorage(); renderDecks(); renderCards();
}
function renderCards() {
  const deck = state.decks[state.activeDeck];
  if (!deck) return;
  const cnt = document.getElementById('deckCardCount');
  if (cnt) cnt.textContent = `${deck.name} — ${deck.cards.length} card${deck.cards.length !== 1 ? 's' : ''}`;
  const btn = document.getElementById('startStudyBtn');
  if (btn) btn.style.display = deck.cards.length >= 1 ? 'inline-flex' : 'none';
  const grid = document.getElementById('cardsGrid');
  if (!grid) return;
  if (deck.cards.length === 0) { grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><span>🃏</span><p>No cards yet! Click "+ New Card".</p></div>`; return; }
  grid.innerHTML = deck.cards.map(card => `
    <div class="card-item">
      <div class="card-front-text">${escHtml(card.front)}</div>
      <div class="card-back-preview">${escHtml(card.back)}</div>
      <button class="card-delete" onclick="deleteCard(${state.activeDeck},${card.id})">🗑</button>
    </div>`).join('');
}
function startStudyMode() {
  const deck = state.decks[state.activeDeck];
  if (!deck?.cards.length) { showToast('⚠️ No cards!'); return; }
  state.studyQueue = [...deck.cards].sort(() => Math.random() - 0.5);
  state.studyIndex = 0; state.cardFlipped = false;
  document.getElementById('cardsContainer').style.display = 'none';
  document.getElementById('studyMode').style.display = 'block';
  showStudyCard();
}
function showStudyCard() {
  const card = state.studyQueue[state.studyIndex];
  document.getElementById('cardFrontText').textContent = card.front;
  document.getElementById('cardBackText').textContent = card.back;
  document.getElementById('flashcardInner').classList.remove('flipped');
  state.cardFlipped = false;
  document.getElementById('studyControls').style.display = 'none';
  document.getElementById('studyCounter').textContent = `Card ${state.studyIndex + 1} of ${state.studyQueue.length}`;
  document.getElementById('studyProgressFill').style.width = `${(state.studyIndex / state.studyQueue.length) * 100}%`;
}
function flipCard() {
  if (state.cardFlipped) return;
  state.cardFlipped = true;
  document.getElementById('flashcardInner').classList.add('flipped');
  document.getElementById('studyControls').style.display = 'flex';
}
function rateCard(rating) {
  state.cardsReviewed++; saveToStorage();
  state.studyIndex++;
  if (state.studyIndex >= state.studyQueue.length) {
    exitStudyMode(); showToast(`🎉 Deck complete! ${state.studyQueue.length} cards reviewed.`); renderDashboard(); return;
  }
  showStudyCard();
}
function exitStudyMode() {
  document.getElementById('studyMode').style.display = 'none';
  document.getElementById('cardsContainer').style.display = 'block';
}

// ╔══════════════════════════════════════════════════════════════
// ║  TASKS
// ╚══════════════════════════════════════════════════════════════
function addTask() {
  const text = document.getElementById('taskInput').value.trim();
  if (!text) { showToast('⚠️ Please enter a task!'); return; }
  const priority = document.getElementById('taskPriority').value;
  const subject = document.getElementById('taskSubject').options[document.getElementById('taskSubject').selectedIndex].text;
  state.tasks.unshift({ id: Date.now(), text, priority, subject, done: false, created: new Date().toISOString() });
  document.getElementById('taskInput').value = '';
  saveToStorage(); renderTaskList(); renderDashboard(); showToast('📋 Task added!');
}
function toggleTask(id) {
  const t = state.tasks.find(t => t.id === id);
  if (!t) return;
  t.done = !t.done;
  state.tasksDone = state.tasks.filter(t => t.done).length;
  saveToStorage(); renderTaskList(); renderDashboard();
  if (t.done) showToast('✅ Task completed! Great work!');
}
function deleteTask(id) {
  state.tasks = state.tasks.filter(t => t.id !== id);
  state.tasksDone = state.tasks.filter(t => t.done).length;
  saveToStorage(); renderTaskList(); renderDashboard();
}
function filterTasks(filter) {
  state.taskFilter = filter;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
  renderTaskList();
}
function renderTaskList() {
  const c = document.getElementById('taskList');
  if (!c) return;
  let filtered = [...state.tasks];
  if (state.taskFilter === 'active') filtered = filtered.filter(t => !t.done);
  else if (state.taskFilter === 'done') filtered = filtered.filter(t => t.done);
  else if (state.taskFilter === 'high') filtered = filtered.filter(t => t.priority === 'high');
  if (!filtered.length) { c.innerHTML = `<div class="empty-state"><span>✅</span><p>No tasks here!</p></div>`; return; }
  c.innerHTML = filtered.map(t => `
    <div class="task-item${t.done?' done':''}">
      <button class="task-checkbox${t.done?' checked':''}" onclick="toggleTask(${t.id})">${t.done?'✓':''}</button>
      <span class="task-text">${escHtml(t.text)}</span>
      <div class="task-meta">
        <span class="priority-badge ${t.priority}">${priorityLabel(t.priority)}</span>
        <span>${t.subject}</span>
      </div>
      <button class="task-delete-btn" onclick="deleteTask(${t.id})">✕</button>
    </div>`).join('');
}
function priorityLabel(p) { return p==='high'?'🔴 High':p==='medium'?'🟡 Med':'🟢 Low'; }

// ╔══════════════════════════════════════════════════════════════
// ║  NOTES
// ╚══════════════════════════════════════════════════════════════
function newNote() {
  const note = { id: Date.now(), title: 'New Note', content: '', color: '#7c3aed', updated: new Date().toISOString() };
  state.notes.unshift(note); saveToStorage(); renderNotesList(); openNote(note.id); showToast('📝 New note created!');
}
function openNote(id) {
  state.activeNoteId = id;
  const note = state.notes.find(n => n.id === id);
  if (!note) return;
  document.getElementById('noteEditorEmpty').style.display = 'none';
  document.getElementById('noteEditorContent').style.display = 'flex';
  document.getElementById('noteTitleInput').value = note.title;
  document.getElementById('noteContentInput').value = note.content;
  document.getElementById('noteColor').value = note.color || '#7c3aed';
  renderNotesList();
}
function onNoteInput() {
  const note = state.notes.find(n => n.id === state.activeNoteId);
  if (!note) return;
  note.title = document.getElementById('noteTitleInput').value || 'Untitled';
  note.content = document.getElementById('noteContentInput').value;
  note.color = document.getElementById('noteColor').value;
  note.updated = new Date().toISOString();
  clearTimeout(state.noteAutoSaveTimeout);
  document.getElementById('noteSaveStatus').textContent = '⏳ Saving...';
  state.noteAutoSaveTimeout = setTimeout(() => {
    saveToStorage(); renderNotesList();
    document.getElementById('noteSaveStatus').textContent = '✓ Auto-saved';
  }, 800);
}
function updateNoteColor() { onNoteInput(); }
function deleteCurrentNote() {
  if (!state.activeNoteId || !confirm('Delete this note?')) return;
  state.notes = state.notes.filter(n => n.id !== state.activeNoteId);
  state.activeNoteId = null; saveToStorage(); renderNotesList();
  document.getElementById('noteEditorEmpty').style.display = 'flex';
  document.getElementById('noteEditorContent').style.display = 'none';
  showToast('🗑️ Note deleted.');
}
function searchNotes() { renderNotesList(document.getElementById('notesSearch').value.toLowerCase()); }
function renderNotesList(q = '') {
  const c = document.getElementById('notesList');
  if (!c) return;
  const notes = q ? state.notes.filter(n => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)) : state.notes;
  if (!notes.length) { c.innerHTML = `<div class="empty-state small"><span>📝</span><p>No notes yet!</p></div>`; return; }
  c.innerHTML = notes.map(note => `
    <div class="note-list-item${note.id===state.activeNoteId?' active':''}" style="border-left-color:${note.color||'#7c3aed'}" onclick="openNote(${note.id})">
      <div class="note-list-title">${escHtml(note.title)}</div>
      <div class="note-list-preview">${escHtml(note.content.substring(0,55)) || 'Empty note...'}</div>
      <div class="note-list-date">${formatDate(note.updated)}</div>
    </div>`).join('');
}

// ╔══════════════════════════════════════════════════════════════
// ║  UTILITIES
// ╚══════════════════════════════════════════════════════════════
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 3200);
}
function formatDate(iso) {
  const d = new Date(iso), diff = Date.now() - d;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff/60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff/3600000)}h ago`;
  return d.toLocaleDateString('en-IN', { day:'numeric', month:'short' });
}
function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function escAttr(str) {
  return String(str).replace(/'/g,"\\'").replace(/\\/g,'\\\\');
}
