"use client";

import { useState, useEffect, useRef } from "react";
import { questions, sections } from "@/lib/questions";

type Phase = "intro" | "quiz" | "loading" | "report";

interface SectionScore {
  section: string;
  total: number;
  correct: number;
  percentage: number;
  wrongQuestions: { text: string; userAnswer: string; correctAnswer: string }[];
}
interface ReportData {
  report: string;
  sectionScores: SectionScore[];
  totalCorrect: number;
  totalPercentage: number;
}

const SECTION_ICONS = ["🙏", "✨", "💛", "💬", "🤝", "🌱"];
const SECTION_COLORS = ["#e74c3c","#e67e22","#f1c40f","#8b5cf6","#ec4899","#10b981"];
const OPTION_COLORS = ["#e74c3c","#e67e22","#f1c40f","#3b82f6"];
const OPTION_ICONS = ["🅐","🅑","🅒","🅓"];

function getScore(pct: number) {
  if (pct >= 87) return { label: "Strong Foundation", color: "#10b981", bg: "#f0fdf4", border: "#86efac" };
  if (pct >= 67) return { label: "Growing Well",      color: "#f59e0b", bg: "#fffbeb", border: "#fcd34d" };
  if (pct >= 47) return { label: "Room to Grow",      color: "#f97316", bg: "#fff7ed", border: "#fdba74" };
  return           { label: "Season of Growth",       color: "#ef4444", bg: "#fef2f2", border: "#fca5a5" };
}

export default function Home() {
  const [phase,    setPhase]    = useState<Phase>("intro");
  const [current,  setCurrent]  = useState(0);
  const [answers,  setAnswers]  = useState<Record<number, boolean | number>>({});
  const [report,   setReport]   = useState<ReportData | null>(null);
  const [error,    setError]    = useState("");
  const [loadStep, setLoadStep] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);

  const q        = questions[current];
  const total    = questions.length;
  const progress = Math.round((current / total) * 100);
  const answered = answers[q?.id] !== undefined;
  const isLast   = current === total - 1;

  const loadMsgs = [
    "Reviewing your answers…",
    "Analysing your patterns…",
    "Identifying growth areas…",
    "Crafting your personal report…",
  ];

  useEffect(() => { topRef.current?.scrollIntoView({ behavior:"smooth", block:"start" }); }, [current, phase]);
  useEffect(() => {
    if (phase !== "loading") return;
    const t = setInterval(() => setLoadStep(s => (s+1) % loadMsgs.length), 2200);
    return () => clearInterval(t);
  }, [phase]);

  function answer(val: boolean | number) { setAnswers(p => ({ ...p, [q.id]: val })); }
  function goNext() { if (!answered) return; if (isLast) submit(); else setCurrent(c => c+1); }
  function goPrev() { if (current > 0) setCurrent(c => c-1); }

  async function submit() {
    setPhase("loading");
    try {
      const res  = await fetch("/api/report", { method:"POST", headers:{"Content-Type":"application/json"}, body: JSON.stringify({ answers }) });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setReport(data); setPhase("report");
    } catch { setError("Something went wrong. Please try again."); setPhase("quiz"); }
  }

  function restart() { setPhase("intro"); setCurrent(0); setAnswers({}); setReport(null); setError(""); }

  // ── NAV ────────────────────────────────────────────────────────────────────
  function Nav({ dark = false, showBar = false }: { dark?: boolean; showBar?: boolean }) {
    return (
      <nav style={{
        background: dark ? "rgba(15,12,26,0.97)" : "white",
        borderBottom: dark ? "1px solid rgba(255,255,255,0.06)" : "1px solid #f1f5f9",
        backdropFilter: "blur(12px)",
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "16px 24px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#e11d48,#be123c)", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontWeight:800, fontSize:13 }}>CR</div>
            <span style={{ fontWeight:700, fontSize:18, color: dark ? "white" : "#0f0c1a", fontFamily:"'Poppins',sans-serif" }}>
              Covenant<span style={{ color:"#e11d48" }}>Ready</span>
            </span>
          </div>
          {showBar && (
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:12, fontWeight:500, color: dark ? "rgba(255,255,255,0.4)" : "#94a3b8" }}>{current+1}/{total}</span>
              <div style={{ width:112, height:6, borderRadius:99, background: dark ? "rgba(255,255,255,0.1)" : "#e2e8f0", overflow:"hidden" }}>
                <div style={{ width:`${progress}%`, height:"100%", borderRadius:99, background:"linear-gradient(90deg,#e11d48,#be123c)", transition:"width 0.5s ease" }} />
              </div>
              <span style={{ fontSize:12, fontWeight:700, color:"#e11d48" }}>{progress}%</span>
            </div>
          )}
        </div>
      </nav>
    );
  }

  // ── INTRO ──────────────────────────────────────────────────────────────────
  if (phase === "intro") {
    return (
      <div style={{ background:"#0f0c1a", minHeight:"100vh", fontFamily:"'Poppins',sans-serif" }} ref={topRef}>
        <Nav dark />
        <div style={{ position:"fixed", top:0, right:0, width:500, height:500, background:"radial-gradient(circle, rgba(225,29,72,0.13) 0%, transparent 70%)", pointerEvents:"none" }} />
        <div style={{ position:"fixed", bottom:0, left:0, width:350, height:350, background:"radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)", pointerEvents:"none" }} />

        <div style={{ maxWidth:1100, margin:"0 auto", padding:"80px 24px 60px", display:"flex", flexDirection:"row", alignItems:"center", gap:80, flexWrap:"wrap" }} className="fade-up">
          {/* Left */}
          <div style={{ flex:1, minWidth:300 }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:24 }}>
              <div style={{ height:2, width:48, background:"#e11d48" }} />
              <span style={{ fontSize:12, fontWeight:600, letterSpacing:"0.15em", textTransform:"uppercase", color:"#e11d48" }}>Relationship Readiness Assessment</span>
            </div>
            <h1 style={{ fontSize:"clamp(2.8rem,5vw,4.8rem)", fontWeight:900, color:"white", lineHeight:1.1, marginBottom:24 }}>
              Know Yourself<br />Before You <span style={{ color:"#e11d48" }}>Commit</span>
            </h1>
            <p style={{ color:"rgba(255,255,255,0.5)", fontSize:"1.05rem", lineHeight:1.8, maxWidth:460, marginBottom:36, fontWeight:300 }}>
              150 honest self-reflection questions across 6 key life areas. Answer truthfully and receive a{" "}
              <span style={{ color:"white", fontWeight:500 }}>personal AI-powered report</span>{" "}
              with specific steps to help you grow into the partner you're called to be.
            </p>
            <div style={{ display:"flex", gap:32, marginBottom:40 }}>
              {[["150","Questions"],["6","Life Areas"],["Free","Always"]].map(([v,l]) => (
                <div key={l}>
                  <div style={{ fontSize:"2rem", fontWeight:900, color:"#e11d48" }}>{v}</div>
                  <div style={{ fontSize:12, fontWeight:500, color:"rgba(255,255,255,0.35)", marginTop:2 }}>{l}</div>
                </div>
              ))}
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:16, flexWrap:"wrap" }}>
              <button onClick={() => setPhase("quiz")} style={{
                display:"flex", alignItems:"center", gap:10, padding:"16px 36px", borderRadius:16,
                background:"linear-gradient(135deg,#e11d48,#be123c)", color:"white", fontWeight:700,
                fontSize:"1.05rem", border:"none", cursor:"pointer", boxShadow:"0 8px 32px rgba(225,29,72,0.35)",
                fontFamily:"'Poppins',sans-serif", transition:"all 0.2s",
              }}>
                Begin Assessment
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
              <span style={{ fontSize:12, color:"rgba(255,255,255,0.25)", fontWeight:500 }}>No account needed · ~20 minutes</span>
            </div>
          </div>

          {/* Right — section cards */}
          <div style={{ flex:1, minWidth:280 }}>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
              {sections.map((s, i) => (
                <div key={s} style={{
                  background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.07)",
                  borderRadius:20, padding:20, animation:`fadeUp 0.5s ease ${i*0.1}s both`,
                }}>
                  <div style={{ fontSize:28, marginBottom:10 }}>{SECTION_ICONS[i]}</div>
                  <div style={{ fontWeight:600, fontSize:13, color:"white", marginBottom:4 }}>{s}</div>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", fontWeight:500 }}>{[25,30,20,25,25,25][i]} questions</div>
                  <div style={{ marginTop:12, height:3, borderRadius:99, background: SECTION_COLORS[i]+"30" }}>
                    <div style={{ height:"100%", width:0, background: SECTION_COLORS[i], borderRadius:99 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── LOADING ────────────────────────────────────────────────────────────────
  if (phase === "loading") {
    return (
      <div style={{ minHeight:"100vh", background:"#f0f4ff", display:"flex", flexDirection:"column" }} ref={topRef}>
        <Nav />
        <div style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div className="fade-in" style={{ background:"white", borderRadius:32, padding:56, maxWidth:400, width:"100%", textAlign:"center", border:"1px solid #e0e7ff", boxShadow:"0 20px 60px rgba(99,102,241,0.08)" }}>
            <div style={{ position:"relative", width:80, height:80, margin:"0 auto 28px" }}>
              <svg style={{ width:80, height:80, animation:"spin 1.3s linear infinite" }} viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="#fee2e2" strokeWidth="5"/>
                <circle cx="40" cy="40" r="34" fill="none" stroke="#e11d48" strokeWidth="5" strokeLinecap="round" strokeDasharray="213" strokeDashoffset="160"/>
              </svg>
              <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", fontSize:24 }}>✦</div>
            </div>
            <h2 style={{ fontWeight:700, fontSize:"1.3rem", color:"#0f172a", marginBottom:8, fontFamily:"'Poppins',sans-serif" }}>Preparing Your Report</h2>
            <p style={{ color:"#64748b", fontSize:14, lineHeight:1.7, marginBottom:24 }}>{loadMsgs[loadStep]}</p>
            <div style={{ display:"flex", gap:6, justifyContent:"center" }}>
              {loadMsgs.map((_,i) => (
                <div key={i} style={{ height:6, borderRadius:99, transition:"all 0.5s", width: i===loadStep ? 28 : 8, background: i<=loadStep ? "#e11d48" : "#e2e8f0" }} />
              ))}
            </div>
            <p style={{ color:"#cbd5e1", fontSize:11, marginTop:20 }}>About 20–30 seconds</p>
          </div>
        </div>
      </div>
    );
  }

  // ── REPORT ─────────────────────────────────────────────────────────────────
  if (phase === "report" && report) {
    const ov = getScore(report.totalPercentage);
    return (
      <div style={{ background:"#f0f4ff", minHeight:"100vh" }} ref={topRef}>
        <Nav />
        <div style={{ maxWidth:720, margin:"0 auto", padding:"40px 16px" }}>
          <div className="fade-up" style={{ textAlign:"center", marginBottom:32 }}>
            <h1 style={{ fontWeight:900, fontSize:"2.2rem", color:"#0f172a", marginBottom:6, fontFamily:"'Poppins',sans-serif" }}>Your Personal Report</h1>
            <p style={{ color:"#94a3b8", fontWeight:500 }}>CovenantReady Assessment Results</p>
          </div>

          {/* Score ring */}
          <div className="fade-up" style={{ background:"white", borderRadius:28, padding:32, marginBottom:16, boxShadow:"0 2px 16px rgba(0,0,0,0.04)", border:`1px solid ${ov.border}` }}>
            <div style={{ display:"flex", alignItems:"center", gap:24 }}>
              <div style={{ position:"relative", flexShrink:0, width:112, height:112 }}>
                <svg style={{ width:112, height:112, transform:"rotate(-90deg)" }} viewBox="0 0 112 112">
                  <circle cx="56" cy="56" r="46" fill="none" stroke="#f1f5f9" strokeWidth="8"/>
                  <circle cx="56" cy="56" r="46" fill="none" stroke={ov.color} strokeWidth="8" strokeLinecap="round" strokeDasharray="289" strokeDashoffset={289-(289*report.totalPercentage)/100} style={{ transition:"stroke-dashoffset 1.2s ease" }}/>
                </svg>
                <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <span style={{ fontSize:"1.5rem", fontWeight:900, color:ov.color }}>{report.totalPercentage}%</span>
                </div>
              </div>
              <div>
                <div style={{ fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:"0.12em", color:ov.color, marginBottom:4 }}>Overall Score</div>
                <div style={{ fontSize:"1.5rem", fontWeight:900, color:"#0f172a", marginBottom:4, fontFamily:"'Poppins',sans-serif" }}>{ov.label}</div>
                <p style={{ color:"#64748b", fontSize:13 }}>{report.totalCorrect} of 150 answered in the healthy direction</p>
              </div>
            </div>
          </div>

          {/* Section grid */}
          <div className="fade-up" style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:16 }}>
            {report.sectionScores.map((s,i) => {
              const sc = getScore(s.percentage);
              return (
                <div key={s.section} style={{ background:"white", borderRadius:20, padding:16, border:"1px solid #f1f5f9" }}>
                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:6 }}>
                    <span style={{ fontSize:20 }}>{SECTION_ICONS[i]}</span>
                    <span style={{ fontSize:14, fontWeight:700, color:sc.color }}>{s.percentage}%</span>
                  </div>
                  <div style={{ fontSize:11, fontWeight:600, color:"#374151", marginBottom:8, lineHeight:1.4 }}>{s.section}</div>
                  <div style={{ height:5, borderRadius:99, background:"#f1f5f9", overflow:"hidden" }}>
                    <div style={{ width:`${s.percentage}%`, height:"100%", background:sc.color, borderRadius:99 }}/>
                  </div>
                </div>
              );
            })}
          </div>

          {/* AI Report */}
          <div className="fade-up" style={{ background:"white", borderRadius:28, padding:28, marginBottom:16, border:"1px solid #f1f5f9" }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20, paddingBottom:16, borderBottom:"1px solid #f1f5f9" }}>
              <div style={{ width:36, height:36, borderRadius:10, background:"linear-gradient(135deg,#e11d48,#be123c)", display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontSize:14 }}>✦</div>
              <div>
                <div style={{ fontWeight:700, color:"#0f172a", fontFamily:"'Poppins',sans-serif" }}>Your Growth Report</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>Personal AI-generated insights</div>
              </div>
            </div>
            <div style={{ color:"#374151", fontSize:14, lineHeight:1.95, whiteSpace:"pre-wrap", fontFamily:"'Georgia',serif" }}>{report.report}</div>
          </div>

          {/* Breakdown */}
          <h2 style={{ fontWeight:900, fontSize:"1.2rem", color:"#0f172a", marginBottom:16, fontFamily:"'Poppins',sans-serif" }} className="fade-up">Detailed Breakdown</h2>
          {report.sectionScores.map((s,i) => {
            const sc = getScore(s.percentage);
            return (
              <div key={s.section} style={{ background:"white", borderRadius:20, overflow:"hidden", marginBottom:14, border:"1px solid #f1f5f9" }}>
                <div style={{ display:"flex", alignItems:"center", gap:12, padding:"16px 20px", borderLeft:`5px solid ${SECTION_COLORS[i]}` }}>
                  <span style={{ fontSize:22 }}>{SECTION_ICONS[i]}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, color:"#0f172a", fontSize:14, fontFamily:"'Poppins',sans-serif" }}>{s.section}</div>
                    <div style={{ fontSize:11, color:"#94a3b8" }}>{s.correct}/{s.total} correct</div>
                  </div>
                  <div style={{ textAlign:"right" }}>
                    <div style={{ fontWeight:700, color:sc.color }}>{s.percentage}%</div>
                    <div style={{ fontSize:11, color:sc.color }}>{sc.label}</div>
                  </div>
                </div>
                {s.wrongQuestions.length === 0 ? (
                  <div style={{ padding:"12px 20px", fontSize:13, color:"#16a34a", background:"#f0fdf4", display:"flex", alignItems:"center", gap:8 }}>✓ All answered in the healthy direction</div>
                ) : s.wrongQuestions.map((wq,wi) => (
                  <div key={wi} style={{ padding:"16px 20px", borderTop:"1px solid #f8faff" }}>
                    <div style={{ fontWeight:600, color:"#1e293b", fontSize:13, marginBottom:10, fontFamily:"'Georgia',serif", lineHeight:1.6 }}>{wq.text}</div>
                    <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                      <div style={{ fontSize:12, padding:"8px 14px", borderRadius:10, background:"#fef2f2", border:"1px solid #fecaca", color:"#dc2626" }}>
                        <span style={{ fontWeight:700 }}>Your answer: </span>{wq.userAnswer}
                      </div>
                      <div style={{ fontSize:12, padding:"8px 14px", borderRadius:10, background:"#f0fdf4", border:"1px solid #bbf7d0", color:"#16a34a" }}>
                        <span style={{ fontWeight:700 }}>Healthier perspective: </span>{wq.correctAnswer}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}

          <div style={{ textAlign:"center", marginTop:32 }} className="fade-up">
            <button onClick={restart} style={{ display:"inline-flex", alignItems:"center", gap:8, padding:"14px 36px", borderRadius:20, background:"linear-gradient(135deg,#e11d48,#be123c)", color:"white", fontWeight:700, fontSize:15, border:"none", cursor:"pointer", boxShadow:"0 8px 24px rgba(225,29,72,0.25)", fontFamily:"'Poppins',sans-serif" }}>
              Take Assessment Again
            </button>
            <p style={{ color:"#94a3b8", fontSize:12, marginTop:12 }}>Consider retaking in 3–6 months to track your growth</p>
          </div>
        </div>
      </div>
    );
  }

  // ── QUIZ ───────────────────────────────────────────────────────────────────
  const si = q.sectionIndex;

  return (
    <div style={{ minHeight:"100vh", background:"#dde8ff", display:"flex", flexDirection:"column" }} ref={topRef}>
      <Nav showBar />

      {/* Centered question area */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"32px 16px" }}>
        <div style={{ width:"100%", maxWidth:680 }} className="slide-q" key={current}>

          {/* Section label */}
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:20 }}>
            <div style={{ width:5, height:28, borderRadius:99, background: SECTION_COLORS[si] }} />
            <span style={{ fontSize:13, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.12em", color:"#475569" }}>
              {SECTION_ICONS[si]}&nbsp;&nbsp;{q.section}
            </span>
          </div>

          {/* WHITE QUESTION CARD */}
          <div style={{ background:"white", borderRadius:28, boxShadow:"0 8px 40px rgba(99,102,241,0.12)", border:"1px solid rgba(255,255,255,0.8)", overflow:"hidden", marginBottom:0 }}>
            <div style={{ height:6, background: SECTION_COLORS[si] }} />

            <div style={{ padding:"36px 40px 40px" }}>
              {/* Q number */}
              <div style={{ fontSize:12, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.12em", color:"#cbd5e1", marginBottom:12 }}>
                Question {current+1} of {total}
              </div>

              {/* Question text */}
              <h2 style={{ fontFamily:"'Poppins',sans-serif", fontWeight:700, fontSize:"1.5rem", color:"#0f172a", lineHeight:1.45, marginBottom:32 }}>
                {q.text}

              </h2>

              {/* ── TRUE / FALSE — big YES / NO bordered buttons like image 1 ── */}
              {q.type === "tf" ? (
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
                  {([true, false] as boolean[]).map(val => {
                    const sel = answers[q.id] === val;
                    return (
                      <button key={String(val)} onClick={() => answer(val)} style={{
                        padding:"28px 0",
                        borderRadius:16,
                        fontWeight:800,
                        fontSize:"1.4rem",
                        letterSpacing:"0.1em",
                        border: sel
                          ? `3px solid ${val ? "#16a34a" : "#dc2626"}`
                          : "2.5px solid #c7d2fe",
                        background: sel ? (val ? "#f0fdf4" : "#fef2f2") : "white",
                        color: sel ? (val ? "#16a34a" : "#dc2626") : "#6366f1",
                        cursor:"pointer",
                        boxShadow: sel ? `0 6px 24px ${val ? "#16a34a33" : "#dc262633"}` : "none",
                        fontFamily:"'Poppins',sans-serif",
                        transition:"all 0.15s",
                      }}>
                        {val ? "YES" : "NO"}
                      </button>
                    );
                  })}
                </div>
              ) : (
                /* ── MCQ — cards with colored top bar like image 2 ── */
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
                  {q.options?.map((opt, idx) => {
                    const sel = answers[q.id] === idx;
                    const col = OPTION_COLORS[idx];
                    return (
                      <button key={idx} onClick={() => answer(idx)} style={{
                        display:"flex",
                        flexDirection:"column",
                        alignItems:"center",
                        textAlign:"center",
                        padding:0,
                        borderRadius:18,
                        border: sel ? `3px solid ${col}` : "2px solid #e2e8f0",
                        background: sel ? col+"12" : "white",
                        cursor:"pointer",
                        boxShadow: sel ? `0 6px 24px ${col}33` : "0 2px 8px rgba(0,0,0,0.04)",
                        overflow:"hidden",
                        transition:"all 0.15s",
                        fontFamily:"'Poppins',sans-serif",
                      }}>
                        {/* Colored top bar — like image 2 */}
                        <div style={{ width:"100%", height:6, background: sel ? col : col+"55", transition:"all 0.15s" }} />
                        {/* Icon area */}
                        <div style={{ padding:"20px 16px 8px", fontSize:28 }}>
                          {["🔴","🟠","🟡","🔵"][idx]}
                        </div>
                        {/* Option text */}
                        <div style={{
                          padding:"0 16px 20px",
                          fontSize:13,
                          fontWeight: sel ? 700 : 500,
                          color: sel ? col : "#374151",
                          lineHeight:1.5,
                        }}>
                          {opt}
                        </div>
                        {/* Checkmark if selected */}
                        {sel && (
                          <div style={{ marginBottom:14, width:24, height:24, borderRadius:99, background:col, display:"flex", alignItems:"center", justifyContent:"center", color:"white", fontSize:13 }}>✓</div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {error && (
            <div style={{ color:"#ef4444", fontSize:13, textAlign:"center", marginTop:12, background:"#fef2f2", padding:"10px 16px", borderRadius:12, border:"1px solid #fecaca" }}>{error}</div>
          )}
        </div>
      </div>

      {/* ── BOTTOM NAV BAR — purple split, exactly like image 1 ── */}
      <div style={{ background:"#8b5cf6", position:"sticky", bottom:0, zIndex:50, boxShadow:"0 -4px 24px rgba(139,92,246,0.25)" }}>
        <div style={{ maxWidth:680, margin:"0 auto", display:"flex" }}>
          <button onClick={goPrev} disabled={current===0} style={{
            flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            padding:"20px 0", fontWeight:600, fontSize:13, letterSpacing:"0.12em",
            textTransform:"uppercase", color: current===0 ? "rgba(255,255,255,0.3)" : "white",
            background:"transparent", border:"none", borderRight:"1px solid rgba(255,255,255,0.2)",
            cursor: current===0 ? "not-allowed" : "pointer", fontFamily:"'Poppins',sans-serif",
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            PREVIOUS
          </button>
          <button onClick={goNext} disabled={!answered} style={{
            flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            padding:"20px 0", fontWeight:600, fontSize:13, letterSpacing:"0.12em",
            textTransform:"uppercase", color: answered ? "white" : "rgba(255,255,255,0.3)",
            background:"transparent", border:"none",
            cursor: answered ? "pointer" : "not-allowed", fontFamily:"'Poppins',sans-serif",
          }}>
            {isLast ? "SUBMIT" : "NEXT"}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
