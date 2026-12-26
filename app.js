// Adult Nursing I — Interactive Study & Quiz SPA
(function () {
  const TOPICS = window.TOPICS_DATA || [];
  const QUIZ = window.QUIZ_DATA || [];
  const CHEAT = window.CHEATSHEET_DATA || [];

  const STORAGE_KEYS = {
    completed: "adult1_completed_topics",
    answers: "adult1_quiz_answers",
    theme: "adult1_theme",
  };

  let state = {
    route: "home", // home | topics | topic | quiz | quiz_run | quiz_result | cheatsheet
    activeTopicId: null,
    activeSectionIdx: 0,
    activeCheatIdx: 0,
    topicSearch: "",
    topicCategory: "all",
    // Quiz state
    quizPool: [],
    quizIndex: 0,
    quizTitle: "",
    quizAnswers: loadJSON(STORAGE_KEYS.answers, {}), // { [qId]: selectedIndex }
    completedTopics: loadJSON(STORAGE_KEYS.completed, []), // array of topic IDs
  };

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJSON(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {}
  }

  // Theme init
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEYS.theme) || "light";
    document.documentElement.setAttribute("data-theme", saved);
    updateThemeBtn(saved);
  }

  function updateThemeBtn(theme) {
    const btn = document.getElementById("themeToggle");
    if (btn) btn.textContent = theme === "dark" ? "☀️" : "🌙";
  }

  window.toggleTheme = function () {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(STORAGE_KEYS.theme, next);
    updateThemeBtn(next);
  };

  // Router
  window.navigate = function (route, param) {
    state.route = route;
    if (route === "topic") {
      state.activeTopicId = param;
      state.activeSectionIdx = 0;
    }
    if (route === "cheatsheet" && typeof param === "number") {
      state.activeCheatIdx = param;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  };

  function setActiveNav() {
    const map = {
      home: "home",
      topics: "topics",
      topic: "topics",
      quiz: "quiz",
      quiz_run: "quiz",
      quiz_result: "quiz",
      cheatsheet: "cheatsheet",
    };
    const active = map[state.route] || "home";
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === active);
    });
  }

  function getQuizStats() {
    const answeredIds = Object.keys(state.quizAnswers);
    let correct = 0;
    let wrongIds = [];
    answeredIds.forEach((idStr) => {
      const q = QUIZ.find((x) => String(x.id) === String(idStr));
      if (!q) return;
      if (state.quizAnswers[idStr] === q.correctIndex) correct++;
      else wrongIds.push(q.id);
    });
    return {
      answered: answeredIds.length,
      correct,
      wrong: wrongIds.length,
      wrongIds,
      percent: answeredIds.length ? Math.round((correct / answeredIds.length) * 100) : 0,
    };
  }

  function getTopicById(id) {
    return TOPICS.find((t) => t.id === id);
  }

  // ========== PAGES ==========

  function renderHome() {
    const stats = getQuizStats();
    const doneCount = state.completedTopics.length;
    const donePct = TOPICS.length ? Math.round((doneCount / TOPICS.length) * 100) : 0;

    return `
      <section class="hero">
        <h1>منصة مذاكرة تمريض بالغين 1 (Adult Nursing I)</h1>
        <p>كل المنهج الـ 17 موضوع مقسّم لصفحات وتابات منظمة من غير ما تنزل لتحت كتير، مع امتحان تفاعلي من 102 سؤال بيشرحلك ليه الإجابة الصح صح وليه كل اختيار تاني غلط.</p>
        <div class="hero-actions">
          <button class="btn btn-white" onclick="navigate('topics')">📚 ابدأ المذاكرة (17 موضوع)</button>
          <button class="btn btn-outline-white" onclick="startQuizAll()">📝 ابدأ الامتحان الشامل (102 سؤال)</button>
          <button class="btn btn-outline-white" onclick="navigate('cheatsheet')">⚡ ورقة ليلة الامتحان</button>
        </div>
      </section>

      <section class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">المواضيع اللي خلّصتها</div>
          <div class="stat-value">${doneCount} / ${TOPICS.length}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${donePct}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">الأسئلة اللي حليتها</div>
          <div class="stat-value">${stats.answered} / ${QUIZ.length}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${Math.round((stats.answered / QUIZ.length) * 100)}%"></div></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">نسبة إجاباتك الصحيحة</div>
          <div class="stat-value">${stats.percent}%</div>
          <div class="stat-label" style="margin-top:6px;">صح: ${stats.correct} · غلط: ${stats.wrong}</div>
        </div>
      </section>

      <section class="quick-grid">
        <div class="quick-card" onclick="navigate('topics')">
          <div class="qc-icon">📖</div>
          <h3>الشرح الكامل (17 موضوع)</h3>
          <p>اضغط على أي موضوع يفتحلك صفحته لوحده ومتقسم تابات (تعريف، أسباب، أعراض، علاج، تمريض) عشان تذاكر بتركيز.</p>
        </div>
        <div class="quick-card" onclick="navigate('quiz')">
          <div class="qc-icon">✅</div>
          <h3>امتحان تفاعلي (102 سؤال)</h3>
          <p>سؤال واحد في كل صفحة. أول ما تختار إجابة هيقولك صح ولا غلط، ليه دي صح، وليه باقي الاختيارات التلاتة غلط!</p>
        </div>
        <div class="quick-card" onclick="navigate('cheatsheet')">
          <div class="qc-icon">⚡</div>
          <h3>لازم متنساش (ليلة الامتحان)</h3>
          <p>5 تابات سريعة: الأرقام الذهبية، الترياقات والطوارئ، الممنوعات، وضعيات المريض، والمقارنات.</p>
        </div>
      </section>
    `;
  }

  function renderTopicsList() {
    const categories = [
      { id: "all", label: "الكل (17)" },
      { id: "surgical", label: "جراحة" },
      { id: "gi", label: "جهاز هضمي وكبد" },
      { id: "resp", label: "جهاز تنفسي" },
      { id: "cardio", label: "قلب وأوعية" },
      { id: "heme", label: "دم وغدد صماء" },
      { id: "onco", label: "أورام" },
    ];

    const q = state.topicSearch.trim().toLowerCase();
    const filtered = TOPICS.filter((t) => {
      const catOk = state.topicCategory === "all" || t.category === state.topicCategory;
      const searchOk =
        !q ||
        t.titleEn.toLowerCase().includes(q) ||
        t.titleAr.toLowerCase().includes(q) ||
        String(t.id) === q;
      return catOk && searchOk;
    });

    return `
      <div class="page-header">
        <div>
          <h2>📚 مواضيع المنهج (اختار أي موضوع يفتح لوحده)</h2>
          <p style="color:var(--text-muted); font-size:14px;">تم إنجاز ${state.completedTopics.length} من ${TOPICS.length} موضوع</p>
        </div>
        <button class="btn btn-secondary" onclick="navigate('home')">← الرئيسية</button>
      </div>

      <div class="filter-bar">
        <input
          type="search"
          class="search-input"
          placeholder="ابحث باسم الموضوع بالعربي أو الإنجليزي..."
          value="${escapeAttr(state.topicSearch)}"
          oninput="setTopicSearch(this.value)"
        />
        ${categories
          .map(
            (c) =>
              `<button class="chip ${state.topicCategory === c.id ? "active" : ""}" onclick="setTopicCategory('${c.id}')">${c.label}</button>`
          )
          .join("")}
      </div>

      <div class="topics-grid">
        ${filtered
          .map((t) => {
            const isDone = state.completedTopics.includes(t.id);
            return `
              <div class="topic-card ${isDone ? "done" : ""}" onclick="navigate('topic', ${t.id})">
                <div class="topic-top">
                  <span class="topic-num">${t.id}</span>
                  <span class="badge ${isDone ? "badge-done" : ""}">${isDone ? "✓ تم" : t.categoryAr}</span>
                </div>
                <h3>${t.titleEn}</h3>
                <div class="topic-ar">${t.titleAr}</div>
                <div style="font-size:12px; color:var(--text-muted); margin-top:4px;">الكتاب: ${t.pages} · ${t.sections.length} أقسام</div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderTopicReader() {
    const t = getTopicById(state.activeTopicId);
    if (!t) return renderTopicsList();
    const isDone = state.completedTopics.includes(t.id);
    const secIdx = Math.min(state.activeSectionIdx, t.sections.length - 1);
    const sec = t.sections[secIdx];
    const prevTopic = getTopicById(t.id - 1);
    const nextTopic = getTopicById(t.id + 1);

    return `
      <div class="page-header">
        <button class="btn btn-secondary" onclick="navigate('topics')">← كل المواضيع</button>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn ${isDone ? "btn-success" : "btn-secondary"}" onclick="toggleTopicDone(${t.id})">
            ${isDone ? "✓ مكتمل" : "○ علّم عليه كمكتمل"}
          </button>
          <button class="btn btn-primary" onclick="startQuizTopic(${t.id})">📝 اختبر نفسك في الموضوع ده</button>
        </div>
      </div>

      <article class="reader-shell">
        <div class="reader-top">
          <div class="reader-title">
            <div style="display:flex; align-items:center; gap:10px; margin-bottom:4px;">
              <span class="topic-num">${t.id}</span>
              <span class="badge">${t.categoryAr} · ${t.pages}</span>
            </div>
            <h2 class="ltr">${t.titleEn}</h2>
            <p>${t.titleAr}</p>
          </div>
        </div>

        <!-- Sub-tabs inside the topic so NO long scrolling! -->
        <div class="reader-tabs" role="tablist">
          ${t.sections
            .map(
              (s, i) => `
              <button class="chip ${i === secIdx ? "active" : ""}" onclick="setSectionIdx(${i})">
                ${s.title}
              </button>`
            )
            .join("")}
        </div>

        <div class="reader-section">
          ${sec.fullTitle ? `<h3>${sec.fullTitle}</h3>` : ""}
          ${sec.html}
        </div>

        <div class="reader-footer">
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-secondary" ${secIdx === 0 ? "disabled" : ""} onclick="setSectionIdx(${secIdx - 1})">← القسم السابق</button>
            <button class="btn btn-primary" ${secIdx >= t.sections.length - 1 ? "disabled" : ""} onclick="setSectionIdx(${secIdx + 1})">القسم التالي →</button>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${prevTopic ? `<button class="btn btn-secondary" onclick="navigate('topic', ${prevTopic.id})">الموضوع السابق (${prevTopic.id})</button>` : ""}
            ${nextTopic ? `<button class="btn btn-secondary" onclick="navigate('topic', ${nextTopic.id})">الموضوع التالي (${nextTopic.id})</button>` : ""}
          </div>
        </div>
      </article>
    `;
  }

  function renderQuizHub() {
    const stats = getQuizStats();
    return `
      <div class="page-header">
        <div>
          <h2>📝 الامتحان التفاعلي (MCQ)</h2>
          <p style="color:var(--text-muted); font-size:14px;">كل سؤال بيفتح في صفحة لوحده، وأول ما تختار بيقولك صح ولا غلط + ليه دي صح + ليه الباقي غلط.</p>
        </div>
        <button class="btn btn-secondary" onclick="navigate('home')">← الرئيسية</button>
      </div>

      <div class="quiz-setup-card" style="margin-bottom:20px;">
        <div style="display:flex; flex-wrap:wrap; gap:12px; align-items:center; justify-content:space-between;">
          <div>
            <h3 style="font-size:20px; margin-bottom:4px;">ابدأ الامتحان الشامل على المنهج كله</h3>
            <p style="color:var(--text-muted); font-size:14px;">102 سؤال · 6 أسئلة على كل موضوع من الـ 17 موضوع · تم حل ${stats.answered} سؤال (${stats.percent}% صح)</p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button class="btn btn-primary" onclick="startQuizAll()">🚀 ابدأ الـ 102 سؤال</button>
            ${stats.wrong > 0 ? `<button class="btn btn-danger" onclick="startQuizWrong()">🔁 راجع الغلطات (${stats.wrong})</button>` : ""}
            ${stats.answered > 0 ? `<button class="btn btn-secondary" onclick="resetQuizProgress()">🗑️ مسح الإجابات</button>` : ""}
          </div>
        </div>
      </div>

      <h3 style="margin-bottom:14px; font-size:18px;">أو اختار موضوع محدد (6 أسئلة لكل موضوع):</h3>
      <div class="topics-grid">
        ${TOPICS.map((t) => {
          const qs = QUIZ.filter((q) => q.topicId === t.id);
          const ans = qs.filter((q) => state.quizAnswers[q.id] !== undefined).length;
          const cor = qs.filter((q) => state.quizAnswers[q.id] === q.correctIndex).length;
          return `
            <div class="topic-card" onclick="startQuizTopic(${t.id})">
              <div class="topic-top">
                <span class="topic-num">${t.id}</span>
                <span class="badge ${ans === qs.length && ans > 0 ? "badge-done" : ""}">${ans}/${qs.length} (صح: ${cor})</span>
              </div>
              <h3>${t.titleEn}</h3>
              <div class="topic-ar">${t.titleAr}</div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderQuizRun() {
    const pool = state.quizPool;
    if (!pool.length) return renderQuizHub();
    const idx = Math.min(state.quizIndex, pool.length - 1);
    const q = pool[idx];
    const t = getTopicById(q.topicId);
    const letters = ["A", "B", "C", "D"];
    const chosen = state.quizAnswers[q.id];
    const isAnswered = chosen !== undefined;
    const isCorrect = isAnswered && chosen === q.correctIndex;

    const answeredInPool = pool.filter((x) => state.quizAnswers[x.id] !== undefined).length;
    const correctInPool = pool.filter((x) => state.quizAnswers[x.id] === x.correctIndex).length;

    return `
      <div class="page-header">
        <button class="btn btn-secondary" onclick="navigate('quiz')">← رجوع لقائمة الامتحانات</button>
        <span class="badge">${state.quizTitle}</span>
      </div>

      <section class="quiz-card">
        <div class="quiz-meta">
          <span>سؤال ${idx + 1} من ${pool.length}</span>
          <span>الموضوع: ${t ? t.titleAr : ""}</span>
          <span>النتيجة الحالية: ${correctInPool} / ${answeredInPool} صح</span>
        </div>
        <div class="progress-bar" style="margin-top:0;">
          <div class="progress-fill" style="width:${Math.round(((idx + 1) / pool.length) * 100)}%"></div>
        </div>

        <div class="quiz-question">${q.id}. ${q.question}</div>

        <div class="options-list">
          ${q.options
            .map((opt, oi) => {
              let cls = "option-btn";
              if (isAnswered) {
                if (oi === q.correctIndex) cls += " correct";
                else if (oi === chosen) cls += " wrong";
              }
              return `
                <button class="${cls}" ${isAnswered ? "disabled" : ""} onclick="selectAnswer(${q.id}, ${oi})">
                  <span class="option-letter">${letters[oi]}</span>
                  <span>${opt}</span>
                </button>
              `;
            })
            .join("")}
        </div>

        ${
          isAnswered
            ? `
          <div class="feedback-box">
            <div class="feedback-header ${isCorrect ? "right" : "wrong"}">
              ${isCorrect ? "✅ إجابة صحيحة! أحسنت 👏" : `❌ إجابة غير صحيحة — الإجابة الصح هي (${letters[q.correctIndex]})`}
            </div>

            <div class="why-right">
              <strong>✅ ليه (${letters[q.correctIndex]}) صح؟</strong><br/>
              ${q.whyRight}
            </div>

            <div style="font-weight:800; font-size:14px; margin-bottom:8px;">❌ ليه باقي الاختيارات غلط؟</div>
            <div class="why-wrong-list">
              ${q.options
                .map((opt, oi) => {
                  if (oi === q.correctIndex) return "";
                  const reason = q.whyWrong[String(oi)] || q.whyWrong[oi] || "";
                  return `
                    <div class="why-wrong-item">
                      <strong>(${letters[oi]}) ${opt}</strong>${oi === chosen ? " <span style='font-size:12px;'>(اختيارك)</span>" : ""}<br/>
                      ${reason}
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        `
            : `<p style="margin-top:16px; color:var(--text-muted); font-size:14px; text-align:center;">اختار إجابة عشان يظهرلك صح ولا غلط والشرح الكامل لكل اختيار.</p>`
        }

        <div class="quiz-nav-row">
          <button class="btn btn-secondary" ${idx === 0 ? "disabled" : ""} onclick="quizPrev()">← السؤال السابق</button>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            ${
              t
                ? `<button class="btn btn-secondary" onclick="navigate('topic', ${t.id})">📖 راجع شرح الموضوع</button>`
                : ""
            }
            ${
              idx < pool.length - 1
                ? `<button class="btn btn-primary" onclick="quizNext()">السؤال التالي →</button>`
                : `<button class="btn btn-success" onclick="finishQuiz()">🏁 عرض النتيجة النهائية</button>`
            }
          </div>
        </div>
      </section>
    `;
  }

  function renderQuizResult() {
    const pool = state.quizPool;
    const correct = pool.filter((x) => state.quizAnswers[x.id] === x.correctIndex).length;
    const wrong = pool.filter((x) => state.quizAnswers[x.id] !== undefined && state.quizAnswers[x.id] !== x.correctIndex);
    const pct = pool.length ? Math.round((correct / pool.length) * 100) : 0;

    return `
      <section class="quiz-card" style="text-align:center;">
        <div style="font-size:52px; margin-bottom:10px;">${pct >= 80 ? "🏆" : pct >= 50 ? "💪" : "📚"}</div>
        <h2 style="font-size:26px; margin-bottom:6px;">النتيجة النهائية — ${state.quizTitle}</h2>
        <div class="stat-value" style="font-size:48px; margin:12px 0;">${pct}%</div>
        <p style="font-size:16px; color:var(--text-muted); margin-bottom:24px;">
          إجابات صح: <strong style="color:var(--success)">${correct}</strong> · 
          إجابات غلط: <strong style="color:var(--danger)">${wrong.length}</strong> · 
          الإجمالي: <strong>${pool.length}</strong>
        </p>
        <div style="display:flex; justify-content:center; gap:10px; flex-wrap:wrap;">
          ${wrong.length ? `<button class="btn btn-danger" onclick="startQuizWrong()">🔁 راجع الغلطات (${wrong.length})</button>` : ""}
          <button class="btn btn-primary" onclick="navigate('quiz')">📝 اختار امتحان تاني</button>
          <button class="btn btn-secondary" onclick="navigate('cheatsheet')">⚡ راجع ورقة ليلة الامتحان</button>
        </div>
      </section>
    `;
  }

  function renderCheatSheet() {
    const tabIdx = Math.min(state.activeCheatIdx, CHEAT.length - 1);
    const tab = CHEAT[tabIdx];
    return `
      <div class="page-header">
        <div>
          <h2>⚡ أهم الحاجات اللي لازم متنساهاش</h2>
          <p style="color:var(--text-muted); font-size:14px;">مقسّمة لـ 5 تابات عشان تراجع ليلة الامتحان في دقايق من غير زحمة.</p>
        </div>
        <button class="btn btn-secondary" onclick="navigate('home')">← الرئيسية</button>
      </div>

      <div class="reader-shell">
        <div class="reader-tabs">
          ${CHEAT.map(
            (c, i) =>
              `<button class="chip ${i === tabIdx ? "active" : ""}" onclick="navigate('cheatsheet', ${i})">${c.label}</button>`
          ).join("")}
        </div>
        <div class="reader-section">
          <h3>${tab.title}</h3>
          ${tab.html}
        </div>
      </div>
    `;
  }

  // ========== ACTIONS ==========
  window.setTopicSearch = function (val) {
    state.topicSearch = val;
    render();
  };

  window.setTopicCategory = function (cat) {
    state.topicCategory = cat;
    render();
  };

  window.setSectionIdx = function (i) {
    state.activeSectionIdx = i;
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  };

  window.toggleTopicDone = function (id) {
    const i = state.completedTopics.indexOf(id);
    if (i >= 0) state.completedTopics.splice(i, 1);
    else state.completedTopics.push(id);
    saveJSON(STORAGE_KEYS.completed, state.completedTopics);
    render();
  };

  window.startQuizAll = function () {
    state.quizPool = [...QUIZ];
    state.quizIndex = 0;
    state.quizTitle = "الامتحان الشامل (102 سؤال)";
    state.route = "quiz_run";
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  };

  window.startQuizTopic = function (topicId) {
    const t = getTopicById(topicId);
    state.quizPool = QUIZ.filter((q) => q.topicId === topicId);
    state.quizIndex = 0;
    state.quizTitle = t ? `اختبار: ${t.titleAr}` : `Topic ${topicId}`;
    state.route = "quiz_run";
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  };

  window.startQuizWrong = function () {
    const stats = getQuizStats();
    if (!stats.wrongIds.length) return;
    state.quizPool = QUIZ.filter((q) => stats.wrongIds.includes(q.id));
    state.quizIndex = 0;
    state.quizTitle = `مراجعة الأخطاء (${stats.wrongIds.length} سؤال)`;
    state.route = "quiz_run";
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  };

  window.selectAnswer = function (qId, optionIdx) {
    if (state.quizAnswers[qId] !== undefined) return;
    state.quizAnswers[qId] = optionIdx;
    saveJSON(STORAGE_KEYS.answers, state.quizAnswers);
    render();
  };

  window.quizPrev = function () {
    if (state.quizIndex > 0) {
      state.quizIndex--;
      window.scrollTo({ top: 0, behavior: "smooth" });
      render();
    }
  };

  window.quizNext = function () {
    if (state.quizIndex < state.quizPool.length - 1) {
      state.quizIndex++;
      window.scrollTo({ top: 0, behavior: "smooth" });
      render();
    }
  };

  window.finishQuiz = function () {
    state.route = "quiz_result";
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  };

  window.resetQuizProgress = function () {
    if (!confirm("هل تريد مسح كل إجاباتك السابقة والبدء من جديد؟")) return;
    state.quizAnswers = {};
    saveJSON(STORAGE_KEYS.answers, state.quizAnswers);
    render();
  };

  function escapeAttr(str) {
    return String(str).replace(/"/g, "&quot;");
  }

  // Main render
  function render() {
    setActiveNav();
    const root = document.getElementById("appRoot");
    if (!root) return;
    switch (state.route) {
      case "topics":
        root.innerHTML = renderTopicsList();
        break;
      case "topic":
        root.innerHTML = renderTopicReader();
        break;
      case "quiz":
        root.innerHTML = renderQuizHub();
        break;
      case "quiz_run":
        root.innerHTML = renderQuizRun();
        break;
      case "quiz_result":
        root.innerHTML = renderQuizResult();
        break;
      case "cheatsheet":
        root.innerHTML = renderCheatSheet();
        break;
      default:
        root.innerHTML = renderHome();
    }
  }

  initTheme();
  render();
})();
