"use client";
import { useState } from "react";
import { UserStatus, UserName, DSAProblem } from "@/types";
import {
  MessageSquare,
  X,
  RefreshCw,
  CheckCircle2,
  Circle,
} from "lucide-react";

interface StatusCellProps {
  status: UserStatus;
  user: UserName;
  problem: DSAProblem;
  currentUser: UserName;
  onUpdate: (user: UserName, status: Partial<UserStatus>) => void;
}

export default function StatusCell({
  status,
  user,
  problem,
  currentUser,
  onUpdate,
}: StatusCellProps) {
  const [showNotes, setShowNotes] = useState(false);
  const [editNotes, setEditNotes] = useState(status.notes || "");
  const isOwn = currentUser === user;

  const toggleDone = () => {
    if (!isOwn) return;
    const newDone = !status.done;
    onUpdate(user, {
      done: newDone,
      solveCount: newDone ? status.solveCount + 1 : status.solveCount,
      lastSolved: newDone ? new Date().toISOString() : status.lastSolved,
    });
  };

  const colorName =
    user === "Badsha" ? "var(--accent-blue)" : "var(--accent-green)";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <button
        onClick={toggleDone}
        disabled={!isOwn}
        style={{
          background: "none",
          border: "none",
          cursor: isOwn ? "pointer" : "default",
          padding: 0,
          display: "flex",
          alignItems: "center",
        }}
        title={isOwn ? (status.done ? "Mark as pending" : "Mark as done") : ""}
      >
        {status.done ? (
          <CheckCircle2 size={18} style={{ color: colorName }} />
        ) : (
          <Circle size={18} style={{ color: "var(--text-muted)" }} />
        )}
      </button>

      {status.solveCount > 0 && (
        <div className="tooltip-container">
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 3,
              fontSize: 11,
              color: "var(--text-muted)",
              background: "var(--bg-elevated)",
              border: "1px solid var(--border-muted)",
              borderRadius: 4,
              padding: "1px 6px",
            }}
          >
            <RefreshCw size={10} /> {status.solveCount}x
          </span>
          <span className="tooltip">
            Solved {status.solveCount} time{status.solveCount !== 1 ? "s" : ""}
          </span>
        </div>
      )}

      {/* <button
        onClick={() => { if (isOwn) { setEditNotes(status.notes || ''); } setShowNotes(true); }}
        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: status.notes ? colorName : 'var(--text-muted)', opacity: 0.7 }}
        title="View notes"
      >
        <MessageSquare size={14} />
      </button> */}

      {/* ********* Notes Modal ********* */}

      {/* THIS IS A BUGGY FEATURE WITH LOTS OF ISSUES - Overaly, centering etc.*/}

      {/* {showNotes && (
        <div className="modal-overlay"  onClick={e => { if (e.target === e.currentTarget) setShowNotes(false); }}>
          <div className="modal-box animate-fade-in" style={{ minWidth: 340, maxWidth: 480 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>{problem.title}</h3>
                <p style={{ margin: '3px 0 0', fontSize: 12, color: colorName }}>{user}'s Notes</p>
              </div>
              <button onClick={() => setShowNotes(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><X size={18} /></button>
            </div>
            {isOwn ? (
              <>
                <textarea
                  className="dsa-input"
                  value={editNotes}
                  onChange={e => setEditNotes(e.target.value)}
                  placeholder="Your approach, edge cases, patterns..."
                  rows={6}
                  style={{ resize: 'vertical', marginBottom: 12 }}
                />
                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                  <button className="btn btn-ghost" onClick={() => setShowNotes(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={() => { onUpdate(user, { notes: editNotes }); setShowNotes(false); }}>Save Notes</button>
                </div>
              </>
            ) : (
              <div style={{ background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: 8, padding: 14, fontSize: 13, color: 'var(--text-secondary)', minHeight: 80, whiteSpace: 'pre-wrap' }}>
                {status.notes || <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No notes yet.</span>}
              </div>
            )}
          </div>
        </div>
      )} */}
    </div>
  );
}
