"use strict";
const $ = (id) => document.getElementById(id);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- 1. Phishing spotter ---------- */
const flagBtns = [...document.querySelectorAll(".flag")];
const TOTAL = flagBtns.filter((b) => b.dataset.real === "true").length;
let found = 0, wrong = 0;

function mark(btn, cls, label, noteCls) {
  btn.dataset.done = "1";
  btn.classList.add(cls);
  const why = document.createElement("span");
  why.className = "why " + noteCls;
  why.textContent = label + btn.dataset.why;
  btn.after(why);
}
function scoreText() {
  let t = `Found ${found} of ${TOTAL} red flags.`;
  if (wrong) t += ` Wrong guesses: ${wrong}.`;
  if (found === TOTAL) t += " You found them all. Nice work!";
  $("phishResult").textContent = t;
}
flagBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    if (btn.dataset.done) return;
    if (btn.dataset.real === "true") { found++; mark(btn, "hit", "Red flag: ", "good"); }
    else { wrong++; mark(btn, "wrong", "Not a red flag: ", "no"); }
    scoreText();
  })
);
$("showMissed").addEventListener("click", () => {
  flagBtns.forEach((btn) => {
    if (!btn.dataset.done && btn.dataset.real === "true") mark(btn, "miss", "You missed this: ", "late");
  });
  scoreText();
});
$("resetPhish").addEventListener("click", () => {
  document.querySelectorAll(".why").forEach((w) => w.remove());
  flagBtns.forEach((b) => { b.classList.remove("hit", "wrong", "miss"); delete b.dataset.done; });
  found = 0; wrong = 0; scoreText();
});

/* ---------- 2. SQL injection simulator (fake, in-memory) ---------- */
const USERS = [
  { u: "admin", p: "Adm1n@2026" },
  { u: "priya", p: "tamil123" },
];
const tautology = /'\s*or\s*'?(\w+)'?\s*=\s*'?\1/i;

$("runLogin").addEventListener("click", () => {
  const u = $("sqlUser").value, p = $("sqlPass").value;
  const out = $("sqlResult");
  let user = null, error = false, injected = false;

  if ($("secureMode").checked) {
    $("sqlQuery").innerHTML =
      "SELECT * FROM users WHERE username = ? AND password = ?\n" +
      `params: ["${esc(u)}", "${esc(p)}"]`;
    user = USERS.find((x) => x.u === u && x.p === p) || null;
  } else {
    $("sqlQuery").innerHTML =
      `SELECT * FROM users WHERE username='<mark>${esc(u)}</mark>' AND password='<mark>${esc(p)}</mark>'`;
    const comment = u.match(/^([^']*)'\s*(--|#)/);
    if (comment) { injected = true; user = USERS.find((x) => x.u === comment[1]) || null; }
    else if (tautology.test(u) || tautology.test(p)) { injected = true; user = USERS[0]; }
    else if (u.includes("'") || p.includes("'")) error = true;
    else user = USERS.find((x) => x.u === u && x.p === p) || null;
  }

  out.className = "";
  if (error) {
    out.className = "bad";
    out.textContent = "SQL syntax error. The stray quote broke the query, which tells an attacker the input is not being handled safely.";
  } else if (user) {
    out.className = injected ? "bad" : "ok";
    out.textContent = injected
      ? `Logged in as ${user.u}. The input changed the query, so the password check was bypassed.`
      : `Logged in as ${user.u} with valid credentials.`;
  } else {
    out.textContent = $("secureMode").checked
      ? "Login failed. Defender mode treats your input as plain data, so the injection has no effect."
      : "Login failed. Wrong username or password.";
  }
});
$("resetSql").addEventListener("click", () => {
  $("sqlUser").value = "priya"; $("sqlPass").value = "tamil123";
  $("secureMode").checked = false;
  $("sqlQuery").textContent = ""; $("sqlResult").textContent = ""; $("sqlResult").className = "";
});
document.querySelectorAll(".hint").forEach((b) =>
  b.addEventListener("click", () => {
    $("sqlUser").value = b.dataset.u;
    $("sqlPass").value = b.dataset.p;
    $("runLogin").click();
  })
);

/* ---------- 3. Password cracking-time estimator ---------- */
const COMMON = ["password", "123456", "12345678", "qwerty", "admin", "letmein", "welcome", "iloveyou", "password1"];
const GUESSES_PER_SEC = 1e10;

function humanTime(sec) {
  if (sec < 1) return "less than a second";
  const units = [["second", 60], ["minute", 60], ["hour", 24], ["day", 365], ["year", Infinity]];
  let v = sec;
  for (const [name, size] of units) {
    if (v < size) {
      if (name === "year" && v >= 1e9) return `${Math.round(v / 1e9).toLocaleString()} billion years`;
      if (name === "year" && v >= 1e6) return `${Math.round(v / 1e6).toLocaleString()} million years`;
      const n = Math.round(v);
      return `${n.toLocaleString()} ${name}${n === 1 ? "" : "s"}`;
    }
    v /= size;
  }
}

$("pw").addEventListener("input", () => {
  const s = $("pw").value;
  if (!s) {
    $("pwPool").textContent = $("pwBits").textContent = $("pwTime").textContent = "-";
    $("pwTip").textContent = "";
    return;
  }
  let pool = 0;
  if (/[a-z]/.test(s)) pool += 26;
  if (/[A-Z]/.test(s)) pool += 26;
  if (/\d/.test(s)) pool += 10;
  if (/[^A-Za-z0-9]/.test(s)) pool += 33;
  const bits = s.length * Math.log2(pool);
  const common = COMMON.includes(s.toLowerCase());
  const seconds = common ? 0 : Math.pow(2, bits) / 2 / GUESSES_PER_SEC;

  $("pwPool").textContent = `${pool} characters`;
  $("pwBits").textContent = `${bits.toFixed(1)} bits`;
  $("pwTime").textContent = common ? "instantly (it is in every attacker's wordlist)"
    : seconds > 3.15e19 ? "more than a trillion years" : humanTime(seconds);
  $("pwTip").textContent = common
    ? "Common passwords are tried first from wordlists, so length and mix do not matter."
    : s.length < 12 ? "Tip: aim for 12 or more characters. Each extra character multiplies the work for an attacker."
    : "Good length. Also use a unique password for every site and turn on MFA.";
});
