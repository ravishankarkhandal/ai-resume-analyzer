// =============================================
// LOADING MESSAGES - Ghoomte time dikhenge
// =============================================
const loadingMessages = [
  "Resume analyze ho raha hai...",
  "Skills dhundh raha hai...",
  "ATS compatibility check ho rahi hai...",
  "Suggestions taiyaar ho rahi hain...",
  "Almost done..."
];

// =============================================
// SCORE COLOR - Score ke hisaab se color
// =============================================
function getScoreColor(score) {
  if (score >= 75) return "green";
  if (score >= 50) return "amber";
  return "red";
}

// =============================================
// MAIN FUNCTION - Jab button click ho
// =============================================
async function analyzeResume() {

  // Step 1: Input boxes se data uthao
  const resume  = document.getElementById("resumeText").value.trim();
  const jobTitle = document.getElementById("jobTitle").value.trim();
  const company  = document.getElementById("company").value.trim();

  // Step 2: Agar resume bahut chhota hai to rok lo
  if (resume.length < 100) {
    alert("Kripya apna pura resume paste karein (kam se kam 100 characters).");
    return;
  }

  // Step 3: Input chhupao, loading dikhao
  document.getElementById("inputSection").style.display   = "none";
  document.getElementById("loadingSection").style.display = "block";
  document.getElementById("errorSection").style.display   = "none";
  document.getElementById("resultsSection").style.display = "none";

  // Step 4: Loading message rotate karo
  let msgIndex = 0;
  const msgTimer = setInterval(function () {
    msgIndex++;
    const el = document.getElementById("loadingMsg");
    if (el) el.textContent = loadingMessages[msgIndex % loadingMessages.length];
  }, 2000);

  // Step 5: Claude AI ke liye prompt banao
  const prompt = `
    You are an expert resume analyst and career coach.
    Analyze the following resume${jobTitle ? ' for the position of "' + jobTitle + '"' : ''}${company ? ' at "' + company + '"' : ''}.

    RESUME:
    ${resume}

    Return ONLY a valid JSON object. No explanation, no markdown, no backticks. Just raw JSON:
    {
      "overall_score": <0-100>,
      "ats_score": <0-100>,
      "content_score": <0-100>,
      "impact_score": <0-100>,
      "summary": "<2-3 sentence overall assessment>",
      "strengths": [
        {"title": "<title>", "detail": "<detail>"},
        {"title": "<title>", "detail": "<detail>"},
        {"title": "<title>", "detail": "<detail>"}
      ],
      "weaknesses": [
        {"title": "<title>", "detail": "<detail>"},
        {"title": "<title>", "detail": "<detail>"},
        {"title": "<title>", "detail": "<detail>"}
      ],
      "suggestions": [
        {"priority": "high",   "text": "<suggestion>"},
        {"priority": "high",   "text": "<suggestion>"},
        {"priority": "medium", "text": "<suggestion>"},
        {"priority": "medium", "text": "<suggestion>"},
        {"priority": "low",    "text": "<suggestion>"}
      ],
      "ats_categories": [
        {"label": "Keywords Match",       "score": <0-100>},
        {"label": "Format & Structure",   "score": <0-100>},
        {"label": "Section Completeness", "score": <0-100>},
        {"label": "Contact Info",         "score": <0-100>}
      ],
      "keywords_found":   ["<kw1>", "<kw2>", "<kw3>", "<kw4>", "<kw5>"],
      "keywords_missing": ["<kw1>", "<kw2>", "<kw3>", "<kw4>"]
    }
  `;

  // Step 6: Claude API ko call karo
  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [
          { role: "user", content: prompt }
        ]
      })
    });

    // Step 7: Jawab lo
    const data = await response.json();

    // Step 8: Text nikalo
    const rawText = data.content.map(function(b) {
      return b.text || "";
    }).join("");

    // Step 9: JSON parse karo
    const cleaned = rawText.replace(/```json|```/g, "").trim();
    const result  = JSON.parse(cleaned);

    // Step 10: Loading band karo
    clearInterval(msgTimer);
    document.getElementById("loadingSection").style.display = "none";

    // Step 11: Results dikhao
    renderResults(result);

  } catch (err) {
    // Agar koi error aaya
    clearInterval(msgTimer);
    document.getElementById("loadingSection").style.display = "none";
    document.getElementById("errorSection").style.display   = "block";
    document.getElementById("inputSection").style.display   = "block";
    document.getElementById("errorMsg").textContent =
      "Error aaya: " + err.message + " — Dobara try karein.";
  }
}

// =============================================
// RESULTS DIKHAO - Sab cards render karo
// =============================================
function renderResults(d) {

  // --- Score Cards ---
  const scores = [
    { label: "Overall",  val: d.overall_score },
    { label: "ATS Score", val: d.ats_score },
    { label: "Content",  val: d.content_score },
    { label: "Impact",   val: d.impact_score }
  ];

  document.getElementById("scoreGrid").innerHTML = scores.map(function(s) {
    return `
      <div class="score-card">
        <div class="score-num ${getScoreColor(s.val)}">${s.val}</div>
        <div class="score-label">${s.label}</div>
      </div>
    `;
  }).join("");

  // --- Summary ---
  document.getElementById("summaryCard").innerHTML = `
    <div class="section-title">💬 Overall Summary</div>
    <div style="font-size:14px; line-height:1.8; color:#444;">${d.summary}</div>
  `;

  // --- ATS Bars ---
  document.getElementById("atsCard").innerHTML = `
    <div class="section-title">🛡️ ATS Compatibility</div>
    ${(d.ats_categories || []).map(function(c) {
      const col = getScoreColor(c.score);
      return `
        <div class="bar-wrap">
          <div class="bar-top">
            <span>${c.label}</span>
            <span>${c.score}/100</span>
          </div>
          <div class="bar-bg">
            <div class="bar-fill ${col}" style="width: ${c.score}%"></div>
          </div>
        </div>
      `;
    }).join("")}
  `;

  // --- Strengths ---
  document.getElementById("strengthsCard").innerHTML = `
    <div class="section-title">✅ Strengths</div>
    ${(d.strengths || []).map(function(s) {
      return `
        <div class="item-row">
          <div class="item-icon">✓</div>
          <div>
            <div class="item-label">${s.title}</div>
            <div>${s.detail}</div>
          </div>
        </div>
      `;
    }).join("")}
  `;

  // --- Weaknesses ---
  document.getElementById("weaknessCard").innerHTML = `
    <div class="section-title">⚠️ Improve Karein</div>
    ${(d.weaknesses || []).map(function(w) {
      return `
        <div class="item-row">
          <div class="item-icon">!</div>
          <div>
            <div class="item-label">${w.title}</div>
            <div>${w.detail}</div>
          </div>
        </div>
      `;
    }).join("")}
  `;

  // --- Suggestions ---
  const priColor = { high: "#dc2626", medium: "#d97706", low: "#16a34a" };
  document.getElementById("suggestionsCard").innerHTML = `
    <div class="section-title">💡 Action Items</div>
    ${(d.suggestions || []).map(function(s) {
      const col = priColor[s.priority] || "#888";
      return `
        <div class="item-row">
          <div class="item-icon">→</div>
          <div>
            <div class="item-label" style="color:${col};">${s.priority} priority</div>
            <div>${s.text}</div>
          </div>
        </div>
      `;
    }).join("")}
  `;

  // --- Keywords ---
  document.getElementById("keywordsCard").innerHTML = `
    <div class="section-title">🏷️ Keywords</div>
    <div class="keyword-section-title">Resume mein mile ✅</div>
    <div class="keyword-wrap">
      ${(d.keywords_found || []).map(function(k) {
        return `<span class="keyword found">${k}</span>`;
      }).join("")}
    </div>
    <div class="keyword-section-title">Missing — Add Karein ❌</div>
    <div class="keyword-wrap">
      ${(d.keywords_missing || []).map(function(k) {
        return `<span class="keyword missing">${k}</span>`;
      }).join("")}
    </div>
  `;

  // --- Results Section Dikhao ---
  document.getElementById("resultsSection").style.display = "block";

  // Upar scroll karo
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// =============================================
// RESET - Sab saaf karo, naya shuru karo
// =============================================
function resetApp() {
  document.getElementById("resultsSection").style.display = "none";
  document.getElementById("errorSection").style.display   = "none";
  document.getElementById("inputSection").style.display   = "block";
  document.getElementById("resumeText").value = "";
  document.getElementById("jobTitle").value   = "";
  document.getElementById("company").value    = "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}