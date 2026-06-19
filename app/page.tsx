"use client";
import { useState, useEffect, useCallback } from "react";
import { DSAProblem, UserName, UserStatus, AppData } from "@/types";
import Login from "./components/Login";
import TrackerTable from "./components/TrackerTable";
import ProblemForm from "./components/ProblemForm";
import Stats from "./components/Stats";
import { use } from "react";
import {
  Code2,
  Plus,
  BarChart2,
  Table,
  LogOut,
  RefreshCw,
  Save,
  AlertCircle,
} from "lucide-react";

type Tab = "table" | "stats";

const EMPTY_DATA: AppData = { problems: [], lastUpdated: "" };

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export default function Home() {
  const [currentUser, setCurrentUser] = useState<UserName | null>(null);
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [tab, setTab] = useState<Tab>("table");
  const [showForm, setShowForm] = useState(false);
  const [editingProblem, setEditingProblem] = useState<
    DSAProblem | undefined
  >();
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [loading, setLoading] = useState(false);

  // Load data from API route handler on user login

  // cant we use import { use } from 'react';

  useEffect(() => {
    if (!currentUser) return;
    const loadData = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/problems");
        if (!res.ok) throw new Error("Failed to fetch problems");
        const loaded = await res.json();
        setData(loaded && Array.isArray(loaded.problems) ? loaded : EMPTY_DATA);
      } catch (e) {
        console.error("Load error:", e);
        setData(EMPTY_DATA);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [currentUser]);

  const handleAddProblem = async (partial: Partial<DSAProblem>) => {
    const now = new Date().toISOString();
    const newProblem: DSAProblem = {
      id: generateId(),
      title: partial.title!,
      link: partial.link || "",
      difficulty: partial.difficulty || "Medium",
      topic: partial.topic || "Array",
      addedBy: currentUser!,
      addedAt: now,
      statuses: partial.statuses || {
        Badsha: { done: false, solveCount: 0, notes: "" },
        Gourav: { done: false, solveCount: 0, notes: "" },
      },
    };

    setSaveStatus("saving");
    try {
      const res = await fetch("/api/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProblem),
      });
      if (!res.ok) throw new Error("Failed to add problem");
      setData((prev) => ({
        ...prev,
        problems: [newProblem, ...prev.problems],
      }));
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (e) {
      console.error("Save error:", e);
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 4000);
    }
    setShowForm(false);
  };

  const handleEditProblem = async (partial: Partial<DSAProblem>) => {
    const problemToUpdate = data.problems.find((p) => p.id === partial.id);
    if (!problemToUpdate) return;
    const updatedProblem = { ...problemToUpdate, ...partial } as DSAProblem;

    setSaveStatus("saving");
    try {
      const res = await fetch("/api/problems", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProblem),
      });
      if (!res.ok) throw new Error("Failed to update problem");
      setData((prev) => ({
        ...prev,
        problems: prev.problems.map((p) =>
          p.id === partial.id ? updatedProblem : p,
        ),
      }));
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (e) {
      console.error("Save error:", e);
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 4000);
    }
    setEditingProblem(undefined);
    setShowForm(false);
  };

  const handleDelete = async (id: string) => {
    setSaveStatus("saving");
    try {
      const res = await fetch(`/api/problems?id=${id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete problem");
      setData((prev) => ({
        ...prev,
        problems: prev.problems.filter((p) => p.id !== id),
      }));
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (e) {
      console.error("Delete error:", e);
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 4000);
    }
  };

  const handleStatusUpdate = async (
    id: string,
    user: UserName,
    status: Partial<UserStatus>,
  ) => {
    const problemToUpdate = data.problems.find((p) => p.id === id);
    if (!problemToUpdate) return;
    const updatedProblem = {
      ...problemToUpdate,
      statuses: {
        ...problemToUpdate.statuses,
        [user]: { ...problemToUpdate.statuses[user], ...status },
      },
    };

    setSaveStatus("saving");
    try {
      const res = await fetch("/api/problems", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedProblem),
      });
      if (!res.ok) throw new Error("Failed to update status");
      setData((prev) => ({
        ...prev,
        problems: prev.problems.map((p) => (p.id === id ? updatedProblem : p)),
      }));
      setSaveStatus("saved");
      setTimeout(() => setSaveStatus("idle"), 2000);
    } catch (e) {
      console.error("Status update error:", e);
      setSaveStatus("error");
      setTimeout(() => setSaveStatus("idle"), 4000);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/problems");
      if (!res.ok) throw new Error("Failed to fetch problems");
      const loaded = await res.json();
      setData(loaded && Array.isArray(loaded.problems) ? loaded : EMPTY_DATA);
    } catch (e) {
      console.error("Refresh error:", e);
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) return <Login onLogin={setCurrentUser} />;

  const userColor =
    currentUser === "Badsha" ? "var(--accent-blue)" : "var(--accent-green)";
  const solvedCount = data.problems.filter(
    (p) => p.statuses[currentUser].done,
  ).length;

  const SaveIndicator = () => {
    if (saveStatus === "saving")
      return (
        <span
          style={{
            fontSize: 12,
            color: "var(--text-muted)",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <RefreshCw
            size={12}
            style={{ animation: "spin 1s linear infinite" }}
          />
          Saving…
        </span>
      );
    if (saveStatus === "saved")
      return (
        <span
          style={{
            fontSize: 12,
            color: "var(--accent-green)",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <Save size={12} />
          Saved
        </span>
      );
    if (saveStatus === "error")
      return (
        <span
          style={{
            fontSize: 12,
            color: "var(--accent-red)",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <AlertCircle size={12} />
          Save failed
        </span>
      );
    return null;
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)" }}>
      {/* Header */}
      <header
        style={{
          background: "var(--bg-card)",
          borderBottom: "1px solid var(--border)",
          padding: "0 20px",
          height: 56,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        {/* Left */}
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Code2 size={20} color="var(--accent-blue)" />
          <span style={{ fontWeight: 700, fontSize: 15 }}>DSA Tracker</span>
          <span
            style={{
              fontSize: 12,
              color: "var(--text-muted)",
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-muted)",
              borderRadius: 4,
              padding: "2px 8px",
            }}
          >
            {data.problems.length} problems
          </span>
        </div>

        {/* Center Tabs */}
        <div
          style={{
            display: "flex",
            gap: 2,
            background: "var(--bg-elevated)",
            borderRadius: 8,
            padding: 3,
            border: "1px solid var(--border-muted)",
          }}
        >
          {(["table", "stats"] as Tab[]).map((t) => (
            <button
              key={t}
              className="btn"
              onClick={() => setTab(t)}
              style={{
                padding: "5px 16px",
                fontSize: 13,
                border: "none",
                background: tab === t ? "var(--bg-card)" : "transparent",
                color: tab === t ? "var(--text-primary)" : "var(--text-muted)",
                boxShadow: tab === t ? "0 1px 3px rgba(0,0,0,0.3)" : "none",
                borderRadius: 6,
              }}
            >
              {t === "table" ? (
                <>
                  <Table size={13} />
                  Problems
                </>
              ) : (
                <>
                  <BarChart2 size={13} />
                  Stats
                </>
              )}
            </button>
          ))}
        </div>

        {/* Right */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <SaveIndicator />

          <button
            className="btn btn-ghost"
            style={{ padding: "5px 8px", border: "none" }}
            onClick={handleRefresh}
            disabled={loading}
            title="Refresh from Database"
          >
            <RefreshCw
              size={14}
              style={{
                animation: loading ? "spin 1s linear infinite" : "none",
              }}
            />
          </button>

          {/* User pill */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "var(--bg-elevated)",
              border: `1px solid ${userColor}30`,
              borderRadius: 20,
              padding: "4px 12px 4px 8px",
            }}
          >
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: userColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 11,
                fontWeight: 700,
                color: "#0D1117",
              }}
            >
              {currentUser[0]}
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, color: userColor }}>
              {currentUser}
            </span>
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
              {solvedCount}/{data.problems.length}
            </span>
          </div>

          <button
            className="btn btn-ghost"
            style={{
              padding: "5px 8px",
              border: "none",
              color: "var(--text-muted)",
            }}
            onClick={() => {
              setCurrentUser(null);
              setData(EMPTY_DATA);
            }}
            title="Log out"
          >
            <LogOut size={14} />
          </button>
        </div>
      </header>

      {/* Sub-toolbar for table tab */}
      {tab === "table" && (
        <div
          style={{
            padding: "12px 20px",
            borderBottom: "1px solid var(--border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "var(--bg-card)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}></div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditingProblem(undefined);
              setShowForm(true);
            }}
          >
            <Plus size={14} />
            Add Problem
          </button>
        </div>
      )}

      {/* Main content */}
      <main>
        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "80px 20px",
              color: "var(--text-muted)",
            }}
          >
            <RefreshCw
              size={24}
              style={{
                animation: "spin 1s linear infinite",
                marginBottom: 12,
                display: "block",
                margin: "0 auto 12px",
              }}
            />
            <p style={{ margin: 0 }}>Loading from MongoDB…</p>
          </div>
        ) : tab === "table" ? (
          <TrackerTable
            problems={data.problems}
            currentUser={currentUser}
            onEdit={(p) => {
              setEditingProblem(p);
              setShowForm(true);
            }}
            onDelete={handleDelete}
            onStatusUpdate={handleStatusUpdate}
          />
        ) : (
          <Stats problems={data.problems} />
        )}
      </main>

      {showForm && (
        <ProblemForm
          problem={editingProblem}
          currentUser={currentUser}
          onSave={editingProblem ? handleEditProblem : handleAddProblem}
          onClose={() => {
            setShowForm(false);
            setEditingProblem(undefined);
          }}
        />
      )}

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
