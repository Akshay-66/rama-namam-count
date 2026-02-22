"use client";
import { useState, useMemo } from "react";
import {
  Search,
  PlusCircle,
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";
import { addChant } from "./actions";
import "./devotee.css";

export default function DevoteeClientUI({
  initialDevotees,
  globalMetrics,
}: any) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDevotee, setSelectedDevotee] = useState<any>(null);
  const [chantCount, setChantCount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  // Optimized Bilingual Search
  const filteredDevotees = useMemo(() => {
    if (!searchTerm) return [];
    return initialDevotees.filter(
      (d: any) =>
        d.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.nameTa.includes(searchTerm),
    );
  }, [searchTerm, initialDevotees]);

  const progress = (globalMetrics.totalCount / globalMetrics.targetCount) * 100;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const addedNum = Number(chantCount);
    if (!addedNum || isSubmitting) return;

    setIsSubmitting(true);
    const result = await addChant(selectedDevotee.id, addedNum);

    if (result.success) {
      setSelectedDevotee((prev: any) => ({
        ...prev,
        totalCount: prev.totalCount + addedNum,
      }));
      globalMetrics.totalCount += addedNum;
      setSuccessMsg(true);
      setChantCount("");
      setTimeout(() => setSuccessMsg(false), 3000);
    } else {
      alert("Error saving count. Please check internet connection.");
    }
    setIsSubmitting(false);
  };

  const progressClamped = Math.min(progress, 100);

  return (
    <div className="devotee-root">
      <header className="header">
        <div className="header-glow" />
        <p className="header-eyebrow">Sri Sri Muralidhara Swamiji Mission</p>
        <h1 className="header-title">
          Rama Namam
          <br />
          Offering
        </h1>
        <p className="header-subtitle">ராம நாமம்</p>
        <div className="header-divider" />
      </header>

      <main className="main">
        {/* Progress Card */}
        <div className="card">
          <p className="progress-label">Group Sankalpa</p>
          <div className="progress-numbers">
            <span className="progress-count">
              {globalMetrics.totalCount.toLocaleString("en-IN")}
            </span>
            <span className="progress-target">
              of {globalMetrics.targetCount.toLocaleString("en-IN")}
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${progressClamped}%` }}
            />
          </div>
          <p className="progress-pct">{progress.toFixed(2)}% completed</p>
        </div>

        {/* Action Card */}
        <div className="card">
          {!selectedDevotee ? (
            <>
              <label className="search-label">
                Find Your Name &nbsp;/&nbsp; உங்கள் பெயர்
              </label>
              <div className="search-wrap">
                <Search className="search-icon" size={17} />
                <input
                  type="text"
                  placeholder="Search English or தமிழ்…"
                  className="search-input"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="devotee-list">
                {filteredDevotees.map((d: any) => (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDevotee(d)}
                    className="devotee-btn"
                  >
                    <div>
                      <div className="devotee-name-en">{d.nameEn}</div>
                      <div className="devotee-name-ta">{d.nameTa}</div>
                    </div>
                    <ChevronRight size={16} className="devotee-chevron" />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div>
              <div className="selected-header">
                <div>
                  <div className="selected-name-en">
                    {selectedDevotee.nameEn}
                  </div>
                  <div className="selected-name-ta">
                    {selectedDevotee.nameTa}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedDevotee(null)}
                  className="change-btn"
                >
                  <ArrowLeft size={11} /> Change
                </button>
              </div>

              <div className="total-box">
                <p className="total-label">Current Total</p>
                <p className="total-count">
                  {selectedDevotee.totalCount.toLocaleString("en-IN")}
                </p>
              </div>

              <form onSubmit={handleSubmit}>
                <input
                  type="number"
                  inputMode="numeric"
                  required
                  placeholder="Today's count"
                  className="count-input"
                  value={chantCount}
                  onChange={(e) => setChantCount(e.target.value)}
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="submit-btn"
                >
                  <PlusCircle size={20} />
                  {isSubmitting ? "Saving…" : "Add Count · சேர்"}
                </button>
              </form>

              {successMsg && (
                <div className="success-msg">
                  <CheckCircle2 size={18} />
                  Registered! Radhe Radhe 🙏
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} Global Organization for Divinity
      </footer>
    </div>
  );
}
