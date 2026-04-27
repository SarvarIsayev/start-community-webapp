import React, { useState, useEffect, useCallback } from "react";

// ═══════════════════════════════════════
//  API — Railway backend bilan aloqa
// ═══════════════════════════════════════
const API_URL = "https://try1-production-5d24.up.railway.app/api";

const api = {
  async get(path) {
    try {
      const res = await fetch(API_URL + path);
      if (!res.ok) throw new Error("API xatolik: " + res.status);
      return await res.json();
    } catch (err) { console.error("GET " + path, err); return null; }
  },
  async post(path, body) {
    try {
      const res = await fetch(API_URL + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return await res.json();
    } catch (err) { console.error("POST " + path, err); return null; }
  },
  async put(path, body) {
    try {
      const res = await fetch(API_URL + path, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return await res.json();
    } catch (err) { console.error("PUT " + path, err); return null; }
  },
  async del(path) {
    try {
      const res = await fetch(API_URL + path, { method: "DELETE" });
      return await res.json();
    } catch (err) { console.error("DEL " + path, err); return null; }
  },
};

// ─── Telegram WebApp ───
const tg = window.Telegram?.WebApp;

// ─── Constants ───
const SPHERES = [
  { id: "business", name: "Business / Kariera", icon: "💼", color: "#7C3AED" },
  { id: "finance", name: "Moliyaviy ahvol", icon: "💰", color: "#10B981" },
  { id: "health", name: "Sog'liq", icon: "🏃", color: "#EF4444" },
  { id: "family", name: "Oila", icon: "👨‍👩‍👧‍👦", color: "#8B5CF6" },
  { id: "relations", name: "Munosabatlar", icon: "🤝", color: "#3B82F6" },
  { id: "parents", name: "Munosabatlar (Ota-Ona)", icon: "👪", color: "#14B8A6" },
  { id: "growth", name: "Shaxsiy o'sish", icon: "📚", color: "#F59E0B" },
  { id: "hobbies", name: "Qiziqishlar", icon: "🎨", color: "#EC4899" },
];

const USER_TABS = [
  { id: "goals", label: "Maqsadlar", icon: "🎯" },
  { id: "weekly", label: "Haftalik", icon: "📅" },
  { id: "daily", label: "Bugungi", icon: "✅" },
  { id: "stats", label: "Statistika", icon: "📊" },
];

const ADMIN_TABS = [
  { id: "users", label: "A'zolar", icon: "👥" },
  { id: "scores", label: "Ballar", icon: "⭐" },
];

// ─── Helpers ───
const formatDate = (d) => new Date(d).toLocaleDateString("uz-UZ", { day: "numeric", month: "short" });
const todayStr = () => new Date().toISOString().split("T")[0];
const getWeekRange = () => {
  const now = new Date();
  const day = now.getDay();
  const start = new Date(now);
  start.setDate(now.getDate() - (day === 0 ? 6 : day - 1));
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return { start: start.toISOString().split("T")[0], end: end.toISOString().split("T")[0] };
};

// ═══════════════════════════════════════
//  STYLES
// ═══════════════════════════════════════
const css = `
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&family=JetBrains+Mono:wght@400;600&display=swap');

:root {
  --bg:#FFFFFF; --bg2:#F8F8FB; --bg3:#F0F0F5;
  --card:#FFFFFF; --card-h:#F5F5FA;
  --border:#E5E7EB; --text:#1A1A2E; --text2:#6B7280;
  --purple:#7C3AED; --purple-l:#6D28D9; --purple-g:rgba(124,58,237,0.1);
  --green:#10B981; --red:#EF4444; --r:14px; --rs:8px;
}
*{margin:0;padding:0;box-sizing:border-box}
body,#root{font-family:'Nunito',sans-serif;background:var(--bg);color:var(--text);min-height:100vh;overflow-x:hidden}
.app{max-width:480px;margin:0 auto;padding-bottom:80px;min-height:100vh}

.reg{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;
  background:radial-gradient(ellipse at 30% 20%,rgba(124,58,237,0.06),transparent 50%),
  radial-gradient(ellipse at 70% 80%,rgba(124,58,237,0.03),transparent 50%),#FFFFFF}
.reg-sub{color:var(--text2);font-size:13px;margin:16px 0 28px;text-align:center;line-height:1.5}
.reg-form{width:100%;max-width:340px;display:flex;flex-direction:column;gap:12px}
.inp-wrap{position:relative;background:var(--bg2);border:1.5px solid var(--border);border-radius:var(--r);transition:border-color .2s,box-shadow .2s}
.inp-wrap:focus-within{border-color:var(--purple);box-shadow:0 0 0 3px var(--purple-g)}
.inp-icon{position:absolute;left:14px;top:50%;transform:translateY(-50%);font-size:17px;pointer-events:none}
.inp-wrap input{width:100%;padding:14px 14px 14px 44px;background:transparent;border:none;color:var(--text);font-family:inherit;font-size:15px;outline:none}
.inp-wrap input::placeholder{color:var(--text2)}
.btn-go{margin-top:8px;padding:15px;border:none;border-radius:var(--r);background:linear-gradient(135deg,#7C3AED,#9333EA);color:#fff;font-family:inherit;font-size:16px;font-weight:800;cursor:pointer;transition:all .2s}
.btn-go:hover{transform:translateY(-1px);box-shadow:0 8px 24px var(--purple-g)}
.btn-go:disabled{opacity:.4;cursor:not-allowed;transform:none}
.role-hint{margin-top:4px;padding:10px 14px;border-radius:var(--rs);font-size:12px;font-weight:600;text-align:center}
.role-admin{background:rgba(124,58,237,0.12);color:var(--purple-l);border:1px solid rgba(124,58,237,0.25)}
.role-user{background:rgba(16,185,129,0.1);color:var(--green);border:1px solid rgba(16,185,129,0.2)}

.hdr{padding:14px 20px 10px;position:sticky;top:0;z-index:20;background:rgba(255,255,255,0.9);backdrop-filter:blur(16px);border-bottom:1px solid var(--border)}
.hdr-row{display:flex;align-items:center;justify-content:space-between}
.hdr-right{display:flex;align-items:center;gap:8px}
.avatar{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,#7C3AED,#9333EA);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#fff}
.uname{font-size:12px;font-weight:600;color:var(--text2)}
.badge{font-size:9px;background:var(--purple);color:#fff;padding:2px 6px;border-radius:4px;font-weight:800}
.btn-sm{padding:5px 10px;border:1px solid var(--border);border-radius:var(--rs);background:transparent;color:var(--text2);font-family:inherit;font-size:11px;cursor:pointer;transition:all .15s}
.btn-sm:hover{border-color:var(--purple);color:var(--purple)}

.tabs{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;z-index:30;display:flex;background:rgba(255,255,255,0.95);border-top:1px solid var(--border);padding:4px 2px calc(env(safe-area-inset-bottom,6px) + 4px);backdrop-filter:blur(16px)}
.tab{flex:1;display:flex;flex-direction:column;align-items:center;gap:1px;padding:7px 2px;border:none;background:transparent;color:var(--text2);font-family:inherit;font-size:9.5px;font-weight:700;cursor:pointer;transition:all .2s;border-radius:8px}
.tab.on{color:var(--purple);background:var(--purple-g)}
.tab-i{font-size:18px}

.sec{padding:16px 18px}
.sec-t{font-size:17px;font-weight:800;margin-bottom:14px;display:flex;align-items:center;gap:8px}

.card{background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:14px;margin-bottom:10px;box-shadow:0 1px 3px rgba(0,0,0,0.04)}

.mg-card{background:linear-gradient(135deg,rgba(124,58,237,0.06),rgba(167,139,250,0.03));border:1px solid rgba(124,58,237,0.15);border-radius:var(--r);padding:18px;margin-bottom:14px}
.mg-label{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:1.5px;color:var(--purple);margin-bottom:4px}
.mg-text{font-size:17px;font-weight:800;line-height:1.3}

.g-item{display:flex;align-items:flex-start;gap:10px;padding:11px;background:var(--card);border:1px solid var(--border);border-radius:var(--rs);margin-bottom:6px}
.g-chk{width:20px;height:20px;min-width:20px;border-radius:5px;border:2px solid var(--border);background:transparent;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s;margin-top:1px;font-size:11px;color:transparent}
.g-chk.on{background:var(--green);border-color:var(--green);color:#fff}
.g-text{flex:1}
.g-name{font-size:13px;font-weight:700}
.g-name.done{text-decoration:line-through;opacity:.45}
.g-desc{font-size:11px;color:var(--text2);margin-top:2px}
.prog{display:flex;align-items:center;gap:10px;margin:12px 0 4px}
.prog-bar{flex:1;height:5px;background:var(--bg3);border-radius:3px;overflow:hidden}
.prog-fill{height:100%;border-radius:3px;background:linear-gradient(90deg,var(--purple),var(--green));transition:width .5s}
.prog-txt{font-size:11px;font-weight:800;color:var(--purple);min-width:34px;text-align:right}

.sp-hdr{display:flex;align-items:center;gap:10px;padding:12px;background:var(--card);border:1px solid var(--border);border-radius:var(--r);margin-bottom:6px;cursor:pointer;transition:all .15s;box-shadow:0 1px 3px rgba(0,0,0,0.04)}
.sp-hdr:hover{background:var(--card-h)}
.sp-hdr.open{border-radius:var(--r) var(--r) 0 0;margin-bottom:0;border-bottom:none}
.sp-icon{font-size:20px}
.sp-name{flex:1;font-size:13px;font-weight:700}
.sp-cnt{font-size:11px;color:var(--text2);font-family:'JetBrains Mono',monospace}
.sp-body{background:var(--card);border:1px solid var(--border);border-top:none;border-radius:0 0 var(--r) var(--r);padding:12px;margin-bottom:6px}

.t-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border)}
.t-row:last-child{border-bottom:none}
.t-text{flex:1;font-size:13px}
.t-text.done{text-decoration:line-through;opacity:.4}
.t-dl{font-size:10px;color:var(--text2);font-family:'JetBrains Mono',monospace}
.t-dl.late{color:var(--red)}
.del-btn{width:22px;height:22px;border:none;background:transparent;color:var(--text2);cursor:pointer;font-size:13px;border-radius:4px;display:flex;align-items:center;justify-content:center;transition:all .1s}
.del-btn:hover{background:rgba(239,68,68,.12);color:var(--red)}

.add-r{display:flex;gap:6px;margin-top:8px}
.add-i{flex:1;padding:9px 10px;background:var(--bg2);border:1px solid var(--border);border-radius:var(--rs);color:var(--text);font-family:inherit;font-size:12px;outline:none}
.add-i:focus{border-color:var(--purple)}
.add-i[type="date"]{max-width:130px;color-scheme:light}
.add-b{padding:9px 14px;background:var(--purple);border:none;border-radius:var(--rs);color:#fff;font-size:16px;font-weight:800;cursor:pointer;line-height:1}

.chart{background:var(--card);border:1px solid var(--border);border-radius:var(--r);padding:18px;margin-bottom:14px;box-shadow:0 1px 3px rgba(0,0,0,0.04)}
.chart-t{font-size:14px;font-weight:800;margin-bottom:14px}
.bar-r{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.bar-l{width:80px;font-size:10px;font-weight:700;color:var(--text2);text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bar-trk{flex:1;height:22px;background:var(--bg3);border-radius:5px;overflow:hidden}
.bar-f{height:100%;border-radius:5px;transition:width .6s;display:flex;align-items:center;justify-content:flex-end;padding-right:7px;font-size:10px;font-weight:900;color:#fff;min-width:24px}

.u-item{display:flex;align-items:center;gap:10px;padding:10px;background:var(--card);border:1px solid var(--border);border-radius:var(--rs);margin-bottom:6px;box-shadow:0 1px 3px rgba(0,0,0,0.04)}
.u-item .avatar{width:36px;height:36px;font-size:14px}
.u-info{flex:1}
.u-name{font-size:13px;font-weight:700}
.u-phone{font-size:11px;color:var(--text2);font-family:'JetBrains Mono',monospace}
.sc-inp{width:44px;padding:5px;text-align:center;background:var(--bg2);border:1px solid var(--border);border-radius:5px;color:var(--text);font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:700;outline:none}
.sc-inp:focus{border-color:var(--purple)}

.empty{text-align:center;padding:28px 14px;color:var(--text2)}
.empty-i{font-size:36px;margin-bottom:6px;opacity:.5}
.empty-t{font-size:12px}
.tarea{width:100%;padding:9px 10px;background:var(--bg2);border:1px solid var(--border);border-radius:var(--rs);color:var(--text);font-family:inherit;font-size:12px;outline:none;resize:vertical;min-height:50px}
.tarea:focus{border-color:var(--purple)}

.st-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.st-box{background:var(--bg2);border-radius:10px;padding:12px;text-align:center}
.st-num{font-size:22px;font-weight:900}
.st-lbl{font-size:10px;color:var(--text2);margin-top:2px}
.sp-pill{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:14px;font-size:10px;font-weight:700;background:rgba(0,0,0,0.03);border:1px solid rgba(0,0,0,0.06)}

.loading{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}
.spinner{width:32px;height:32px;border:3px solid var(--border);border-top-color:var(--purple);border-radius:50%;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
`;

// ═══════════════════════════════════════
//  LOGO
// ═══════════════════════════════════════
function Logo({ size = "large" }) {
  const s = size === "large" ? 1 : 0.55;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <svg width={280 * s} height={90 * s} viewBox="0 0 280 90" fill="none">
        <circle cx="22" cy="32" r="18" fill="#7C3AED" />
        <text x="52" y="42" fontFamily="'Nunito',sans-serif" fontWeight="900" fontSize="38" fill="#1A1A2E">START</text>
        <text x="22" y="82" fontFamily="'Nunito',sans-serif" fontWeight="900" fontSize="36" fill="#7C3AED">COMMUNITY</text>
      </svg>
    </div>
  );
}

// ═══════════════════════════════════════
//  REGISTRATION
// ═══════════════════════════════════════
function Registration({ onRegister, tgUser }) {
  const [name, setName] = useState(tgUser ? (tgUser.first_name + " " + (tgUser.last_name || "")).trim() : "");
  const [phone, setPhone] = useState("");

  const handleRegister = async () => {
    if (!name.trim() || phone.replace(/\D/g, "").length < 7) return;

    const data = await api.post("/user/register", {
      telegramId: tgUser ? tgUser.id : Date.now(),
      firstName: name.split(" ")[0] || name,
      lastName: name.split(" ").slice(1).join(" ") || "",
      phone: phone.trim(),
      username: tgUser ? tgUser.username || "" : "",
    });

    if (data) onRegister(data);
  };

  return (
    <div className="reg">
      <Logo size="large" />
      <div className="reg-sub">Guruh a'zolari uchun shaxsiy maqsad va<br/>progress kuzatuv tizimi</div>
      <div className="reg-form">
        <div className="inp-wrap">
          <span className="inp-icon">👤</span>
          <input placeholder="Ism va familiya" value={name} onChange={e => setName(e.target.value)} />
        </div>
        <div className="inp-wrap">
          <span className="inp-icon">📱</span>
          <input placeholder="+998 90 123 45 67" value={phone} onChange={e => setPhone(e.target.value)} type="tel" />
        </div>
        <button className="btn-go" disabled={!name.trim() || phone.replace(/\D/g, "").length < 7} onClick={handleRegister}>
          Kirish →
        </button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════
//  GOALS SECTION
// ═══════════════════════════════════════
function GoalsSection({ user, goals, mainGoal, onRefresh }) {
  const [showAdd, setShowAdd] = useState(false);
  const [nGoal, setNGoal] = useState("");
  const [nDesc, setNDesc] = useState("");
  const [editMain, setEditMain] = useState(false);
  const [mainTxt, setMainTxt] = useState(mainGoal || "");
  const done = goals.filter(g => g.done).length;

  const saveMain = async () => {
    await api.put("/user/" + user.telegram_id + "/main-goal", { mainGoal: mainTxt.trim() });
    setEditMain(false);
    onRefresh();
  };

  const addGoal = async () => {
    if (!nGoal.trim()) return;
    await api.post("/user/" + user.telegram_id + "/goals", { text: nGoal.trim(), description: nDesc.trim() });
    setNGoal(""); setNDesc(""); setShowAdd(false);
    onRefresh();
  };

  const toggleGoal = async (g) => {
    await api.put("/user/" + user.telegram_id + "/goals/" + g.id, { done: !g.done });
    onRefresh();
  };

  const deleteGoal = async (g) => {
    await api.del("/user/" + user.telegram_id + "/goals/" + g.id);
    onRefresh();
  };

  return (
    <div className="sec">
      <div className="sec-t">🎯 Asosiy Maqsad & 10 ta Maqsad</div>
      <div className="mg-card">
        <div className="mg-label">🏆 #1 Asosiy Maqsad (3 oy)</div>
        {editMain ? (
          <div style={{ display: "flex", gap: 6 }}>
            <input className="add-i" style={{ flex: 1 }} value={mainTxt} onChange={e => setMainTxt(e.target.value)} placeholder="Asosiy maqsadingiz..." autoFocus />
            <button className="add-b" onClick={saveMain}>✓</button>
          </div>
        ) : (
          <div className="mg-text" style={{ cursor: "pointer" }} onClick={() => { setMainTxt(mainGoal || ""); setEditMain(true); }}>
            {mainGoal || <span style={{ color: "var(--text2)", fontSize: 13 }}>Bosing va maqsadingizni yozing...</span>}
          </div>
        )}
      </div>

      <div className="prog">
        <div className="prog-bar"><div className="prog-fill" style={{ width: (goals.length ? (done / goals.length) * 100 : 0) + "%" }} /></div>
        <div className="prog-txt">{done}/{goals.length}</div>
      </div>

      {goals.map((g, i) => (
        <div className="g-item" key={g.id}>
          <button className={"g-chk" + (g.done ? " on" : "")} onClick={() => toggleGoal(g)}>{g.done ? "✓" : ""}</button>
          <div className="g-text">
            <div className={"g-name" + (g.done ? " done" : "")}>{i + 1}. {g.text}</div>
            {g.description && <div className="g-desc">{g.description}</div>}
          </div>
          <button className="del-btn" onClick={() => deleteGoal(g)}>×</button>
        </div>
      ))}

      {goals.length < 10 && !showAdd && (
        <button className="btn-sm" style={{ width: "100%", padding: 10, marginTop: 4 }} onClick={() => setShowAdd(true)}>
          + Maqsad qo'shish ({goals.length}/10)
        </button>
      )}

      {showAdd && (
        <div className="card" style={{ marginTop: 6 }}>
          <input className="add-i" style={{ width: "100%", marginBottom: 6 }} placeholder="Maqsad nomi..." value={nGoal} onChange={e => setNGoal(e.target.value)} autoFocus />
          <textarea className="tarea" placeholder="Tavsif (ixtiyoriy)..." value={nDesc} onChange={e => setNDesc(e.target.value)} rows={2} />
          <div style={{ display: "flex", gap: 6, marginTop: 8, justifyContent: "flex-end" }}>
            <button className="btn-sm" onClick={() => setShowAdd(false)}>Bekor</button>
            <button className="add-b" style={{ fontSize: 12, padding: "7px 14px" }} onClick={addGoal}>Qo'shish</button>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
//  WEEKLY SECTION
// ═══════════════════════════════════════
function WeeklySection({ user, weeklyTasks, onRefresh }) {
  const [openSp, setOpenSp] = useState(null);
  const [nTask, setNTask] = useState("");
  const [nDl, setNDl] = useState("");
  const week = getWeekRange();

  const addTask = async (sphere) => {
    if (!nTask.trim()) return;
    await api.post("/user/" + user.telegram_id + "/tasks/" + sphere, { text: nTask.trim(), deadline: nDl || null });
    setNTask(""); setNDl("");
    onRefresh();
  };

  const toggleTask = async (sphere, task) => {
    await api.put("/user/" + user.telegram_id + "/tasks/" + sphere + "/" + task.id, { done: !task.done });
    onRefresh();
  };

  const deleteTask = async (sphere, task) => {
    await api.del("/user/" + user.telegram_id + "/tasks/" + sphere + "/" + task.id);
    onRefresh();
  };

  return (
    <div className="sec">
      <div className="sec-t">📅 Haftalik Reja</div>
      <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 12, fontFamily: "'JetBrains Mono',monospace" }}>
        {formatDate(week.start)} — {formatDate(week.end)}
      </div>
      {SPHERES.map(s => {
        const tasks = weeklyTasks[s.id] || [];
        const dn = tasks.filter(t => t.done).length;
        const isOpen = openSp === s.id;
        return (
          <div key={s.id}>
            <div className={"sp-hdr" + (isOpen ? " open" : "")} onClick={() => setOpenSp(isOpen ? null : s.id)}>
              <span className="sp-icon">{s.icon}</span>
              <span className="sp-name">{s.name}</span>
              <span className="sp-cnt">{dn}/{tasks.length}</span>
              <span style={{ color: "var(--text2)", fontSize: 11 }}>{isOpen ? "▲" : "▼"}</span>
            </div>
            {isOpen && (
              <div className="sp-body">
                {tasks.length === 0 && <div className="empty" style={{ padding: 12 }}><div className="empty-t">Hali vazifalar yo'q</div></div>}
                {tasks.map(t => (
                  <div className="t-row" key={t.id}>
                    <button className={"g-chk" + (t.done ? " on" : "")} style={{ width: 18, height: 18, minWidth: 18, fontSize: 9 }}
                      onClick={() => toggleTask(s.id, t)}>{t.done ? "✓" : ""}</button>
                    <span className={"t-text" + (t.done ? " done" : "")}>{t.text}</span>
                    {t.deadline && <span className={"t-dl" + (t.deadline < todayStr() && !t.done ? " late" : "")}>{formatDate(t.deadline)}</span>}
                    <button className="del-btn" onClick={() => deleteTask(s.id, t)}>×</button>
                  </div>
                ))}
                <div className="add-r">
                  <input className="add-i" placeholder="Yangi vazifa..." value={nTask} onChange={e => setNTask(e.target.value)}
                    onKeyDown={e => e.key === "Enter" && addTask(s.id)} />
                  <input className="add-i" type="date" value={nDl} onChange={e => setNDl(e.target.value)} />
                  <button className="add-b" onClick={() => addTask(s.id)}>+</button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════
//  DAILY SECTION
// ═══════════════════════════════════════
function DailySection({ user, weeklyTasks, onRefresh }) {
  const td = todayStr();
  const allTasks = [];
  SPHERES.forEach(s => {
    (weeklyTasks[s.id] || []).forEach(t => {
      if (t.deadline === td || (!t.done && t.deadline && t.deadline <= td)) allTasks.push({ ...t, sphere: s });
    });
  });
  SPHERES.forEach(s => {
    (weeklyTasks[s.id] || []).forEach(t => {
      if (!t.done && !t.deadline && !allTasks.find(a => a.id === t.id)) allTasks.push({ ...t, sphere: s });
    });
  });

  const toggleTask = async (t) => {
    await api.put("/user/" + user.telegram_id + "/tasks/" + t.sphere.id + "/" + t.id, { done: !t.done });
    onRefresh();
  };

  return (
    <div className="sec">
      <div className="sec-t">✅ Bugungi Vazifalar</div>
      <div style={{ fontSize: 11, color: "var(--text2)", marginBottom: 12, fontFamily: "'JetBrains Mono',monospace" }}>
        {new Date().toLocaleDateString("uz-UZ", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      </div>
      {allTasks.length === 0 ? (
        <div className="empty"><div className="empty-i">🎉</div><div className="empty-t">Barcha vazifalar bajarildi yoki hali qo'shilmagan</div></div>
      ) : allTasks.map(t => (
        <div className="card" key={t.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className={"g-chk" + (t.done ? " on" : "")} style={{ width: 20, height: 20, minWidth: 20, fontSize: 10 }}
            onClick={() => toggleTask(t)}>{t.done ? "✓" : ""}</button>
          <div style={{ flex: 1 }}>
            <div className={"t-text" + (t.done ? " done" : "")} style={{ fontWeight: 600 }}>{t.text}</div>
            <div className="sp-pill" style={{ marginTop: 4, borderColor: t.sphere.color + "33", color: t.sphere.color }}>
              {t.sphere.icon} {t.sphere.name}
            </div>
          </div>
          {t.deadline && <span className={"t-dl" + (t.deadline < td ? " late" : "")}>{t.deadline < td ? "⚠️ " : ""}{formatDate(t.deadline)}</span>}
        </div>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════
//  STATS SECTION
// ═══════════════════════════════════════
function StatsSection({ user, goals, weeklyTasks, scores }) {
  const totalTasks = Object.values(weeklyTasks).flat().length;
  const doneTasks = Object.values(weeklyTasks).flat().filter(t => t.done).length;

  return (
    <div className="sec">
      <div className="sec-t">📊 Statistika</div>
      <div className="chart">
        <div className="chart-t">📊 8 Soha — Baholash (1-10)</div>
        {SPHERES.map(s => {
          const v = scores[s.id] || 0;
          return (
            <div className="bar-r" key={s.id}>
              <div className="bar-l">{s.icon} {s.name.split("/")[0].split("(")[0].trim()}</div>
              <div className="bar-trk">
                <div className="bar-f" style={{ width: (v * 10) + "%", background: "linear-gradient(90deg," + s.color + "99," + s.color + ")" }}>
                  {v > 0 ? v : ""}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="st-grid">
        <div className="st-box">
          <div className="st-num" style={{ color: "var(--purple)" }}>{goals.filter(g => g.done).length}/{goals.length}</div>
          <div className="st-lbl">Maqsadlar bajarildi</div>
        </div>
        <div className="st-box">
          <div className="st-num" style={{ color: "var(--green)" }}>{doneTasks}/{totalTasks}</div>
          <div className="st-lbl">Haftalik vazifalar</div>
        </div>
      </div>
      {!user.is_admin && (
        <div className="card" style={{ textAlign: "center", color: "var(--text2)", fontSize: 12, marginTop: 8 }}>
          🔒 Soha ballari faqat admin tomonidan o'zgartiriladi
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
//  ADMIN SECTIONS
// ═══════════════════════════════════════
function AdminUsers({ users }) {
  return (
    <div className="sec">
      <div className="sec-t">👥 Guruh A'zolari ({users.length})</div>
      {users.length === 0
        ? <div className="empty"><div className="empty-i">👤</div><div className="empty-t">Hali a'zolar yo'q</div></div>
        : users.map(u => (
          <div className="u-item" key={u.id}>
            <div className="avatar">{(u.first_name || "?").charAt(0).toUpperCase()}</div>
            <div className="u-info">
              <div className="u-name">{u.first_name} {u.last_name} {u.is_admin ? <span className="badge">ADMIN</span> : ""}</div>
              <div className="u-phone">{u.phone || "Raqam yo'q"}</div>
            </div>
          </div>
        ))
      }
    </div>
  );
}

function AdminScores({ users, onRefresh }) {
  const [sel, setSel] = useState(null);
  const [scores, setScores] = useState({});
  const nonAdmin = users.filter(u => !u.is_admin);

  const loadScores = async (telegramId) => {
    setSel(telegramId);
    const data = await api.get("/user/" + telegramId);
    if (data) setScores(data.scores || {});
  };

  const saveScore = async (sphere, value) => {
    const newScores = { ...scores, [sphere]: Math.max(0, Math.min(10, parseInt(value) || 0)) };
    setScores(newScores);
    await api.put("/admin/scores/" + sel, { scores: newScores });
  };

  return (
    <div className="sec">
      <div className="sec-t">⭐ Soha Ballari</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {nonAdmin.map(u => (
          <button key={u.telegram_id} className="btn-sm"
            style={sel === u.telegram_id ? { borderColor: "var(--purple)", color: "var(--purple)", background: "var(--purple-g)" } : {}}
            onClick={() => loadScores(u.telegram_id)}>{u.first_name} {u.last_name}</button>
        ))}
      </div>
      {sel && (
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Ballarni kiriting (1-10)</div>
          {SPHERES.map(s => (
            <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 16 }}>{s.icon}</span>
              <span style={{ flex: 1, fontSize: 12 }}>{s.name}</span>
              <input className="sc-inp" type="number" min="0" max="10" value={scores[s.id] || 0}
                onChange={e => saveScore(s.id, e.target.value)} />
              <span style={{ fontSize: 10, color: "var(--text2)" }}>/10</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════
//  MAIN APP
// ═══════════════════════════════════════
export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState("goals");
  const [userData, setUserData] = useState(null);
  const [allUsers, setAllUsers] = useState([]);

  const tgUser = tg?.initDataUnsafe?.user || null;

  // Telegram WebApp'ni sozlash
  useEffect(() => {
    if (tg) {
      tg.ready();
      tg.expand();
    }
  }, []);

  // Foydalanuvchini yuklash
  useEffect(() => {
    (async () => {
      if (tgUser) {
        const data = await api.get("/user/" + tgUser.id);
        if (data && data.telegram_id && data.phone) {
          setUser(data);
          setUserData(data);
          if (data.is_admin) {
            const users = await api.get("/admin/users");
            if (users) setAllUsers(users);
          }
        }
      }
      setLoading(false);
    })();
  }, []);

  const refreshData = useCallback(async () => {
    if (!user) return;
    const data = await api.get("/user/" + user.telegram_id);
    if (data) {
      setUser(data);
      setUserData(data);
    }
    if (user.is_admin) {
      const users = await api.get("/admin/users");
      if (users) setAllUsers(users);
    }
  }, [user]);

  const handleRegister = (data) => {
    setUser(data);
    setUserData(data);
    refreshData();
  };

  if (loading) return (
    <><style>{css}</style>
    <div className="loading"><div className="spinner"></div><div style={{ color: "var(--text2)", fontSize: 13 }}>Yuklanmoqda...</div></div></>
  );

  if (!user) return (
    <><style>{css}</style>
    <Registration onRegister={handleRegister} tgUser={tgUser} /></>
  );

  const goals = userData?.goals || [];
  const weeklyTasks = userData?.weeklyTasks || {};
  const scores = userData?.scores || {};
  const tabs = user.is_admin ? [...USER_TABS, ...ADMIN_TABS] : USER_TABS;

  return (
    <><style>{css}</style>
    <div className="app">
      <div className="hdr">
        <div className="hdr-row">
          <Logo size="small" />
          <div className="hdr-right">
            <div style={{ textAlign: "right" }}>
              <div className="uname">{user.first_name} {user.is_admin ? <span className="badge">ADMIN</span> : ""}</div>
            </div>
            <div className="avatar">{(user.first_name || "?").charAt(0).toUpperCase()}</div>
          </div>
        </div>
      </div>

      {tab === "goals" && <GoalsSection user={user} goals={goals} mainGoal={user.main_goal} onRefresh={refreshData} />}
      {tab === "weekly" && <WeeklySection user={user} weeklyTasks={weeklyTasks} onRefresh={refreshData} />}
      {tab === "daily" && <DailySection user={user} weeklyTasks={weeklyTasks} onRefresh={refreshData} />}
      {tab === "stats" && <StatsSection user={user} goals={goals} weeklyTasks={weeklyTasks} scores={scores} />}
      {tab === "users" && user.is_admin && <AdminUsers users={allUsers} />}
      {tab === "scores" && user.is_admin && <AdminScores users={allUsers} onRefresh={refreshData} />}

      <div className="tabs">
        {tabs.map(t => (
          <button key={t.id} className={"tab" + (tab === t.id ? " on" : "")} onClick={() => setTab(t.id)}>
            <span className="tab-i">{t.icon}</span>{t.label}
          </button>
        ))}
      </div>
    </div>
    </>
  );
}
