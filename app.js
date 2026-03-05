// Main app
window.AppState = {
  lang: localStorage.getItem('wf_lang') || 'fr',
  access: localStorage.getItem('wf_access') === '1',
  regions: [],
  names_en: {},
  aliases: {},
  learn: null,
  quiz: null,
};

const Views = {
  access: document.getElementById('view-access'),
  home: document.getElementById('view-home'),
  learn: document.getElementById('view-learn'),
  quiz: document.getElementById('view-quiz'),
};

function showView(name){
  Object.entries(Views).forEach(([k,el])=>{el.hidden = k!==name;});
  applyI18n();
}

// --- Answer logic
function acceptedAnswersFor(code){
  const up = code.toUpperCase();
  const langs = ['fr','de','en'];
  const out = [];

  // Intl.DisplayNames per language
  for(const lg of langs){
    const dn = getDisplayNames(lg);
    if(dn){
      const name = dn.of(up);
      if(name) out.push(name);
    }
  }

  // fallback English name
  if(window.AppState.names_en[up]) out.push(window.AppState.names_en[up]);

  // aliases
  const a = window.AppState.aliases[up];
  if(a){
    for(const lg of Object.keys(a)){
      out.push(...a[lg]);
    }
  }

  // Normalize & unique
  const norm = new Set(out.map(normalizeAnswer).filter(Boolean));
  return norm;
}

function correctNameForDisplay(code){
  const up = code.toUpperCase();
  const dn = getDisplayNames(window.AppState.lang);
  return dn?.of(up) || window.AppState.names_en[up] || up;
}

function checkUserAnswer(code, userText){
  const acceptable = acceptedAnswersFor(code);
  const u = normalizeAnswer(userText);
  return acceptable.has(u);
}

// --- LEARN
function startLearn(){
  const all = [...window.AppState.regions];
  shuffle(all);
  window.AppState.learn = {
    list: all,
    idx: 0,
    correct: 0,
    done: false,
  };
  document.getElementById('learn-results').hidden = true;
  document.getElementById('learn-next').disabled = true;
  setLearnQuestion();
  showView('learn');
}

function setLearnQuestion(){
  const st = window.AppState.learn;
  const total = st.list.length;
  const idx = st.idx;
  const code = st.list[idx];

  document.getElementById('learn-progress').textContent = `${idx+1}/${total}`;

  const img = document.getElementById('learn-flag');
  img.src = flagUrl(code);
  img.alt = 'flag ' + code;

  const input = document.getElementById('learn-input');
  input.value = '';
  input.disabled = false;
  input.focus();

  const fb = document.getElementById('learn-feedback');
  fb.textContent = '';
  fb.className = 'feedback';

  document.getElementById('learn-check').disabled = false;
  document.getElementById('learn-next').disabled = true;
}

function learnCheck(){
  const st = window.AppState.learn;
  if(st.done) return;
  const code = st.list[st.idx];
  const input = document.getElementById('learn-input');
  const ans = input.value;

  const ok = checkUserAnswer(code, ans);
  const fb = document.getElementById('learn-feedback');
  if(ok){
    st.correct++;
    fb.textContent = t('correct');
    fb.className = 'feedback ok';
  } else {
    fb.textContent = `${t('wrong')} ${t('answer_was')} ${correctNameForDisplay(code)}`;
    fb.className = 'feedback bad';
  }

  input.disabled = true;
  document.getElementById('learn-check').disabled = true;
  document.getElementById('learn-next').disabled = false;
}

function learnNext(){
  const st = window.AppState.learn;
  st.idx++;
  if(st.idx >= st.list.length){
    st.done = true;
    const total = st.list.length;
    document.getElementById('learn-results').hidden = false;
    document.getElementById('learn-score').textContent = t('score_line', st.correct, total);
    document.getElementById('learn-next').disabled = true;
    return;
  }
  setLearnQuestion();
}

// --- QUIZ
let quizTimerId = null;

function startQuiz(){
  const all = [...window.AppState.regions];
  shuffle(all);
  const take = Math.min(100, all.length);
  const list = all.slice(0, take);

  window.AppState.quiz = {
    list,
    idx: 0,
    correct: 0,
    done: false,
    remaining: 15*60,
    startedAt: null,
  };

  document.getElementById('quiz-results').hidden = true;
  document.getElementById('quiz-next').disabled = true;
  document.getElementById('quiz-progress').textContent = `1/${take}`;
  document.getElementById('quiz-timer').textContent = formatTime(15*60);

  setQuizQuestion();
  startTimer();
  showView('quiz');
}

function setQuizQuestion(){
  const st = window.AppState.quiz;
  const total = st.list.length;
  const code = st.list[st.idx];

  document.getElementById('quiz-progress').textContent = `${st.idx+1}/${total}`;

  const img = document.getElementById('quiz-flag');
  img.src = flagUrl(code);
  img.alt = 'flag ' + code;

  const input = document.getElementById('quiz-input');
  input.value = '';
  input.disabled = false;
  input.focus();

  const fb = document.getElementById('quiz-feedback');
  fb.textContent = '';
  fb.className = 'feedback';

  document.getElementById('quiz-check').disabled = false;
  document.getElementById('quiz-next').disabled = true;
}

function quizCheck(){
  const st = window.AppState.quiz;
  if(st.done) return;
  const code = st.list[st.idx];
  const input = document.getElementById('quiz-input');
  const ok = checkUserAnswer(code, input.value);

  const fb = document.getElementById('quiz-feedback');
  if(ok){
    st.correct++;
    fb.textContent = t('correct');
    fb.className = 'feedback ok';
  } else {
    fb.textContent = `${t('wrong')} ${t('answer_was')} ${correctNameForDisplay(code)}`;
    fb.className = 'feedback bad';
  }

  input.disabled = true;
  document.getElementById('quiz-check').disabled = true;
  document.getElementById('quiz-next').disabled = false;
}

function quizNext(){
  const st = window.AppState.quiz;
  st.idx++;
  if(st.idx >= st.list.length){
    endQuiz(false);
    return;
  }
  setQuizQuestion();
}

function startTimer(){
  const st = window.AppState.quiz;
  if(quizTimerId) clearInterval(quizTimerId);
  st.startedAt = performance.now();

  quizTimerId = setInterval(()=>{
    if(!window.AppState.quiz || window.AppState.quiz.done) return;
    const elapsed = Math.floor((performance.now() - st.startedAt)/1000);
    const remaining = Math.max(0, 15*60 - elapsed);
    st.remaining = remaining;
    document.getElementById('quiz-timer').textContent = formatTime(remaining);
    if(remaining <= 0){
      endQuiz(true);
    }
  }, 250);
}

function endQuiz(timeUp){
  const st = window.AppState.quiz;
  if(!st || st.done) return;
  st.done = true;
  if(quizTimerId) { clearInterval(quizTimerId); quizTimerId = null; }

  // disable controls
  document.getElementById('quiz-input').disabled = true;
  document.getElementById('quiz-check').disabled = true;
  document.getElementById('quiz-next').disabled = true;

  const total = st.list.length;
  document.getElementById('quiz-results').hidden = false;

  const topLine = timeUp ? (t('time_up') + ' ') : '';
  document.getElementById('quiz-score').textContent = topLine + t('score_line', st.correct, total);
}

// --- INIT / EVENTS
async function init(){
  // Load local data
  window.AppState.regions = await loadJSON('data/regions.json');
  window.AppState.names_en = await loadJSON('data/names_en.json');
  window.AppState.aliases = await loadJSON('data/aliases.json');

  // language buttons
  document.querySelectorAll('.lang-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      window.AppState.lang = btn.dataset.lang;
      localStorage.setItem('wf_lang', window.AppState.lang);
      applyI18n();
      // refresh feedback answer rendering if needed
    });
  });

  // gate
  document.getElementById('btn-enter').addEventListener('click', ()=>{
    window.AppState.access = true;
    localStorage.setItem('wf_access','1');
    showView('home');
  });

  // home nav
  document.getElementById('go-learn').addEventListener('click', startLearn);
  document.getElementById('go-quiz').addEventListener('click', startQuiz);

  document.getElementById('back-home-1').addEventListener('click', ()=>{ showView('home'); });
  document.getElementById('back-home-2').addEventListener('click', ()=>{ if(quizTimerId) clearInterval(quizTimerId); quizTimerId=null; showView('home'); });

  // learn actions
  document.getElementById('learn-check').addEventListener('click', learnCheck);
  document.getElementById('learn-next').addEventListener('click', learnNext);
  document.getElementById('learn-input').addEventListener('keydown', (e)=>{ if(e.key==='Enter' && !document.getElementById('learn-check').disabled) learnCheck(); });
  document.getElementById('learn-restart').addEventListener('click', startLearn);

  // quiz actions
  document.getElementById('quiz-check').addEventListener('click', quizCheck);
  document.getElementById('quiz-next').addEventListener('click', quizNext);
  document.getElementById('quiz-input').addEventListener('keydown', (e)=>{ if(e.key==='Enter' && !document.getElementById('quiz-check').disabled) quizCheck(); });
  document.getElementById('quiz-restart').addEventListener('click', startQuiz);

  // initial view
  applyI18n();
  if(window.AppState.access){
    showView('home');
  } else {
    showView('access');
  }
}

init().catch(err=>{
  console.error(err);
  const app = document.getElementById('app');
  app.innerHTML = `<p style="color:#ff5c6c;font-weight:700">Error: ${err.message}</p>`;
});
