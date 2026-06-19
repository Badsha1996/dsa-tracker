"use client";
import { useState } from "react";
import { DSAProblem, Difficulty, Topic, UserName } from "@/types";
import { X } from "lucide-react";

interface ProblemFormProps {
  problem?: DSAProblem;
  currentUser: UserName;
  onSave: (p: Partial<DSAProblem>) => void;
  onClose: () => void;
}

const TOPICS: Topic[] = [
  "Array",
  "String",
  "LinkedList",
  "Tree",
  "Graph",
  "DP",
  "Backtracking",
  "Greedy",
  "BinarySearch",
  "Stack",
  "Queue",
  "Heap",
  "Trie",
  "Math",
  "Other",
];
const DIFFICULTIES: Difficulty[] = ["Easy", "Medium", "Hard"];

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label
        style={{
          display: "block",
          fontSize: 11,
          fontWeight: 600,
          color: "var(--text-secondary)",
          marginBottom: 6,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

export default function ProblemForm({
  problem,
  currentUser,
  onSave,
  onClose,
}: ProblemFormProps) {
  const isEdit = !!problem;
  const [title, setTitle] = useState(problem?.title || "");
  const [link, setLink] = useState(problem?.link || "");
  const [difficulty, setDifficulty] = useState<Difficulty>(
    problem?.difficulty || "Medium",
  );
  const [topic, setTopic] = useState<Topic>(problem?.topic || "Array");
  const [myDone, setMyDone] = useState(
    problem?.statuses[currentUser]?.done || false,
  );
  const [mySolveCount, setMySolveCount] = useState(
    problem?.statuses[currentUser]?.solveCount || 0,
  );
  const [myNotes, setMyNotes] = useState(
    problem?.statuses[currentUser]?.notes || "",
  );

  const handleSave = () => {
    if (!title.trim()) return alert("Problem title is required");
    const now = new Date().toISOString();
    const statusUpdate = {
      done: myDone,
      solveCount: mySolveCount,
      notes: myNotes,
      lastSolved: myDone ? now : problem?.statuses[currentUser]?.lastSolved,
    };

    if (isEdit) {
      onSave({
        ...problem,
        title: title.trim(),
        link: link.trim(),
        difficulty,
        topic,
        statuses: {
          ...problem.statuses,
          [currentUser]: statusUpdate,
        },
      });
    } else {
      const defaultStatus = {
        done: false,
        solveCount: 0,
        notes: "",
        lastSolved: undefined,
      };
      onSave({
        title: title.trim(),
        link: link.trim(),
        difficulty,
        topic,
        addedBy: currentUser,
        addedAt: now,
        statuses: {
          Badsha: currentUser === "Badsha" ? statusUpdate : defaultStatus,
          Gourav: currentUser === "Gourav" ? statusUpdate : defaultStatus,
        },
      });
    }
  };

  return (
    <div
      className="modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-box animate-fade-in">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
            {isEdit ? "Edit Problem" : "Add New Problem"}
          </h2>
          <button
            onClick={onClose}
            className="btn btn-ghost"
            style={{ padding: "5px", border: "none" }}
          >
            <X size={18} />
          </button>
        </div>

        <Field label="Problem Title *">
          <input
            className="dsa-input"
            placeholder="e.g. Two Sum"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field>

        <Field label="Problem Link">
          <input
            className="dsa-input"
            placeholder="https://leetcode.com/problems/..."
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
        </Field>

        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Field label="Difficulty">
            <select
              className="dsa-input"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty)}
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Topic">
            <select
              className="dsa-input"
              value={topic}
              onChange={(e) => setTopic(e.target.value as Topic)}
            >
              {TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--border)",
            marginTop: 4,
            paddingTop: 16,
          }}
        >
          <p
            style={{
              margin: "0 0 12px",
              fontSize: 12,
              color: "var(--text-secondary)",
              fontWeight: 600,
              textTransform: "uppercase",
              letterSpacing: "0.06em",
            }}
          >
            Your Status ({currentUser})
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              marginBottom: 12,
            }}
          >
            <Field label="Solved?">
              <div style={{ display: "flex", gap: 8 }}>
                {[true, false].map((val) => (
                  <button
                    key={String(val)}
                    onClick={() => setMyDone(val)}
                    className="btn"
                    style={{
                      flex: 1,
                      justifyContent: "center",
                      background:
                        myDone === val
                          ? val
                            ? "rgba(63,185,80,0.15)"
                            : "rgba(248,81,73,0.1)"
                          : "var(--bg-base)",
                      border: `1px solid ${myDone === val ? (val ? "rgba(63,185,80,0.4)" : "rgba(248,81,73,0.3)") : "var(--border)"}`,
                      color:
                        myDone === val
                          ? val
                            ? "var(--accent-green)"
                            : "var(--accent-red)"
                          : "var(--text-muted)",
                    }}
                  >
                    {val ? "✓ Done" : "✗ Pending"}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Times Solved">
              <input
                className="dsa-input"
                type="number"
                min={0}
                value={mySolveCount}
                onChange={(e) =>
                  setMySolveCount(Math.max(0, parseInt(e.target.value) || 0))
                }
              />
            </Field>
          </div>

          <Field label="Notes / Approach">
            <textarea
              className="dsa-input"
              placeholder="Key observations, approach, patterns used..."
              value={myNotes}
              onChange={(e) => setMyNotes(e.target.value)}
              rows={3}
              style={{ resize: "vertical" }}
            />
          </Field>
        </div>

        <div
          style={{
            display: "flex",
            gap: 8,
            justifyContent: "flex-end",
            marginTop: 4,
          }}
        >
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={handleSave}>
            {isEdit ? "Save Changes" : "Add Problem"}
          </button>
        </div>
      </div>
    </div>
  );
}
