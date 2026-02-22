"use client";
import { useState } from "react";
import {
  Users,
  Activity,
  UserPlus,
  Edit3,
  Trash2,
  LayoutDashboard,
} from "lucide-react";
import {
  addDevotee,
  updateTarget,
  deleteDevotee,
  manualUpdateCount,
} from "./actions";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import "./admin.css";

export default function AdminClientUI({ devotees, metrics, logs }: any) {
  const [activeTab, setActiveTab] = useState("users");
  const [newEnName, setNewEnName] = useState("");
  const [newTaName, setNewTaName] = useState("");
  const [newInitialCount, setNewInitialCount] = useState(0);

  const chartData = Object.values(
    logs.reduce((acc: any, log: any) => {
      const date = new Date(log.timestamp).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
      if (!acc[date]) acc[date] = { date, chants: 0 };
      acc[date].chants += log.countAdded;
      return acc;
    }, {}),
  ).reverse() as any[];

  const handleAddDevotee = async (e: React.FormEvent) => {
    e.preventDefault();
    await addDevotee(newEnName, newTaName, Number(newInitialCount));
    setNewEnName("");
    setNewTaName("");
    setNewInitialCount(0);
    alert("Devotee Added Successfully!");
  };

  const progress = (metrics.totalCount / metrics.targetCount) * 100;

  return (
    <div className="admin-root">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <p className="sidebar-logo-eyebrow">Admin</p>
          <h2 className="sidebar-logo-title">
            Rama
            <br />
            Namam
          </h2>
        </div>
        <div className="sidebar-divider" />
        <p className="nav-label">Navigation</p>
        <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <button
            className={`nav-btn ${activeTab === "users" ? "active" : ""}`}
            onClick={() => setActiveTab("users")}
          >
            <Users size={16} /> Devotees
          </button>
          <button
            className={`nav-btn ${activeTab === "metrics" ? "active" : ""}`}
            onClick={() => setActiveTab("metrics")}
          >
            <Activity size={16} /> Metrics
          </button>
        </nav>
        <div className="sidebar-footer">
          <p>© {new Date().getFullYear()}</p>
          <p>Global Org for Divinity</p>
        </div>
      </aside>

      {/* Main */}
      <main className="admin-main">
        {activeTab === "users" && (
          <div>
            <h1 className="page-title">Devotees</h1>

            {/* Add Form */}
            <form className="add-form" onSubmit={handleAddDevotee}>
              <div className="form-group">
                <label className="form-label">English Name</label>
                <input
                  type="text"
                  placeholder="e.g. Akshay B"
                  required
                  value={newEnName}
                  onChange={(e) => setNewEnName(e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tamil Name</label>
                <input
                  type="text"
                  placeholder="e.g. அக்ஷய் பி"
                  required
                  value={newTaName}
                  onChange={(e) => setNewTaName(e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="form-group" style={{ maxWidth: 130 }}>
                <label className="form-label">Initial Count</label>
                <input
                  type="number"
                  placeholder="0"
                  required
                  value={newInitialCount}
                  onChange={(e) => setNewInitialCount(Number(e.target.value))}
                  className="form-input"
                />
              </div>
              <button type="submit" className="add-btn">
                <UserPlus size={16} /> Add Devotee
              </button>
            </form>

            {/* Table */}
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>English</th>
                    <th>Tamil</th>
                    <th>Total Count</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {devotees.map((devotee: any) => (
                    <tr key={devotee.id}>
                      <td className="td-en">{devotee.nameEn}</td>
                      <td className="td-ta">{devotee.nameTa}</td>
                      <td className="td-count">
                        {devotee.totalCount.toLocaleString("en-IN")}
                      </td>
                      <td>
                        <div className="td-actions">
                          <button
                            className="action-btn edit"
                            title="Edit Count"
                            onClick={async () => {
                              const val = window.prompt(
                                `New total count for ${devotee.nameEn}:`,
                                devotee.totalCount,
                              );
                              if (val !== null) {
                                await manualUpdateCount(
                                  devotee.id,
                                  parseInt(val),
                                );
                                alert("Updated successfully!");
                              }
                            }}
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            className="action-btn del"
                            title="Delete Devotee"
                            onClick={async () => {
                              if (
                                confirm(
                                  `Remove ${devotee.nameEn}? This will delete all their data.`,
                                )
                              ) {
                                await deleteDevotee(devotee.id);
                                alert("Devotee removed.");
                              }
                            }}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "metrics" && (
          <div>
            <h1 className="page-title">Global Metrics</h1>

            <div className="metrics-grid">
              <div className="metric-card">
                <p className="metric-label">Total Group Chants</p>
                <p className="metric-value">
                  {metrics.totalCount.toLocaleString("en-IN")}
                </p>
                <div className="metric-progress-track">
                  <div
                    className="metric-progress-fill"
                    style={{ width: `${Math.min(progress, 100)}%` }}
                  />
                </div>
              </div>
              <div className="metric-card">
                <p className="metric-label">Global Target</p>
                <p className="metric-value slate">
                  {metrics.targetCount.toLocaleString("en-IN")}
                </p>
              </div>
              <div className="metric-card">
                <p className="metric-label">Completion</p>
                <p className="metric-value">{progress.toFixed(1)}%</p>
              </div>
            </div>

            <div className="chart-card">
              <h2 className="chart-title">Daily Chanting Activity</h2>
              <div style={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="rgba(255,255,255,0.04)"
                    />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#5c4f42",
                        fontSize: 11,
                        fontFamily: "DM Sans",
                      }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{
                        fill: "#5c4f42",
                        fontSize: 11,
                        fontFamily: "DM Sans",
                      }}
                      dx={-5}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#1a1714",
                        border: "1px solid rgba(255,255,255,0.07)",
                        borderRadius: "10px",
                        color: "#f5ede4",
                        fontSize: 13,
                        fontFamily: "DM Sans",
                        boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
                      }}
                      cursor={{
                        stroke: "rgba(249,115,22,0.2)",
                        strokeWidth: 1,
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="chants"
                      stroke="#f97316"
                      strokeWidth={2.5}
                      dot={{
                        r: 4,
                        fill: "#f97316",
                        strokeWidth: 2,
                        stroke: "#0c0a09",
                      }}
                      activeDot={{
                        r: 6,
                        fill: "#fbbf24",
                        stroke: "#0c0a09",
                        strokeWidth: 2,
                      }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
