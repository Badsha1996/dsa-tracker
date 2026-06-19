"use client";
import { useState, useMemo } from "react";
import { DSAProblem, UserName, UserStatus } from "@/types";
import StatusCell from "./StatusCell";
import {
  ExternalLink,
  Edit2,
  Trash2,
  ChevronUp,
  ChevronDown,
  Search,
  Filter,
} from "lucide-react";

interface TrackerTableProps {
  problems: DSAProblem[];
  currentUser: UserName;
  onEdit: (p: DSAProblem) => void;
  onDelete: (id: string) => void;
  onStatusUpdate: (
    id: string,
    user: UserName,
    status: Partial<UserStatus>,
  ) => void;
}

type SortKey = "title" | "difficulty" | "topic" | "addedAt";
type SortDir = "asc" | "desc";

const DIFF_ORDER = { Easy: 0, Medium: 1, Hard: 2 };

export default function TrackerTable({
  problems,
  currentUser,
  onEdit,
  onDelete,
  onStatusUpdate,
}: TrackerTableProps) {
  const [sort, setSort] = useState<{ key: SortKey; dir: SortDir }>({
    key: "addedAt",
    dir: "desc",
  });
  const [search, setSearch] = useState("");
  const [filterDiff, setFilterDiff] = useState("All");
  const [filterTopic, setFilterTopic] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const topics = useMemo(
    () => ["All", ...Array.from(new Set(problems.map((p) => p.topic))).sort()],
    [problems],
  );

  const sorted = useMemo(() => {
    let filtered = problems.filter((p) => {
      const q = search.toLowerCase();
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.topic.toLowerCase().includes(q)
      )
        return false;
      if (filterDiff !== "All" && p.difficulty !== filterDiff) return false;
      if (filterTopic !== "All" && p.topic !== filterTopic) return false;
      if (filterStatus === "Done" && !p.statuses[currentUser].done)
        return false;
      if (filterStatus === "Pending" && p.statuses[currentUser].done)
        return false;
      return true;
    });

    return filtered.sort((a, b) => {
      let av: string | number = "",
        bv: string | number = "";
      if (sort.key === "title") {
        av = a.title.toLowerCase();
        bv = b.title.toLowerCase();
      } else if (sort.key === "difficulty") {
        av = DIFF_ORDER[a.difficulty];
        bv = DIFF_ORDER[b.difficulty];
      } else if (sort.key === "topic") {
        av = a.topic;
        bv = b.topic;
      } else if (sort.key === "addedAt") {
        av = a.addedAt;
        bv = b.addedAt;
      }
      if (av < bv) return sort.dir === "asc" ? -1 : 1;
      if (av > bv) return sort.dir === "asc" ? 1 : -1;
      return 0;
    });
  }, [
    problems,
    search,
    filterDiff,
    filterTopic,
    filterStatus,
    sort,
    currentUser,
  ]);

  const toggleSort = (key: SortKey) => {
    setSort((s) =>
      s.key === key
        ? { key, dir: s.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );
  };

  const SortIcon = ({ k }: { k: SortKey }) =>
    sort.key === k ? (
      sort.dir === "asc" ? (
        <ChevronUp size={12} />
      ) : (
        <ChevronDown size={12} />
      )
    ) : (
      <span style={{ opacity: 0.3 }}>
        <ChevronUp size={12} />
      </span>
    );

  const diffColor = (d: string) =>
    d === "Easy"
      ? "var(--accent-green)"
      : d === "Medium"
        ? "var(--accent-orange)"
        : "var(--accent-red)";
  const diffBg = (d: string) =>
    d === "Easy"
      ? "rgba(63,185,80,0.12)"
      : d === "Medium"
        ? "rgba(240,136,62,0.12)"
        : "rgba(248,81,73,0.12)";

  return (
    <div>
      {/* Filters */}
      <div
        style={{
          padding: "14px 20px",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          gap: 10,
          flexWrap: "wrap",
          alignItems: "center",
        }}
      >
        <div style={{ position: "relative", flex: 1, minWidth: 180 }}>
          <Search
            size={14}
            style={{
              position: "absolute",
              left: 10,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text-muted)",
            }}
          />
          <input
            className="dsa-input"
            placeholder="Search problems..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ paddingLeft: 32 }}
          />
        </div>
        <select
          className="dsa-input"
          value={filterDiff}
          onChange={(e) => setFilterDiff(e.target.value)}
          style={{ width: "auto", minWidth: 110 }}
        >
          {["All", "Easy", "Medium", "Hard"].map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
        <select
          className="dsa-input"
          value={filterTopic}
          onChange={(e) => setFilterTopic(e.target.value)}
          style={{ width: "auto", minWidth: 120 }}
        >
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
        <select
          className="dsa-input"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{ width: "auto", minWidth: 130 }}
        >
          {["All", "Done", "Pending"].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <span
          style={{
            fontSize: 12,
            color: "var(--text-muted)",
            whiteSpace: "nowrap",
          }}
        >
          {sorted.length} / {problems.length} problems
        </span>
      </div>

      {/* Table */}
      <div style={{ overflowX: "auto" }}>
        <table className="dsa-table" style={{ minWidth: 900 }}>
          <thead>
            <tr>
              <th style={{ width: 36 }}>#</th>
              <th
                onClick={() => toggleSort("title")}
                style={{ cursor: "pointer", userSelect: "none" }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  Problem <SortIcon k="title" />
                </span>
              </th>
              <th
                onClick={() => toggleSort("difficulty")}
                style={{ cursor: "pointer", userSelect: "none", width: 100 }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  Difficulty <SortIcon k="difficulty" />
                </span>
              </th>
              <th
                onClick={() => toggleSort("topic")}
                style={{ cursor: "pointer", userSelect: "none", width: 110 }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  Topic <SortIcon k="topic" />
                </span>
              </th>
              <th style={{ width: 160, color: "var(--accent-blue)" }}>
                Badsha
              </th>
              <th style={{ width: 160, color: "var(--accent-green)" }}>
                Gourav
              </th>
              <th style={{ width: 80, textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  style={{
                    textAlign: "center",
                    padding: "48px 20px",
                    color: "var(--text-muted)",
                  }}
                >
                  {search || filterDiff !== "All" || filterTopic !== "All"
                    ? "No problems match your filters."
                    : "No problems yet. Add your first problem!"}
                </td>
              </tr>
            ) : (
              sorted.map((p, idx) => (
                <tr key={p.id} className="animate-fade-in">
                  <td
                    style={{ color: "var(--text-muted)", fontSize: 12 }}
                    className="mono"
                  >
                    {String(idx + 1).padStart(2, "0")}
                  </td>
                  <td>
                    <div
                      style={{ display: "flex", alignItems: "center", gap: 8 }}
                    >
                      <span style={{ fontSize: 14, fontWeight: 500 }}>
                        {p.title}
                      </span>
                      {p.link && (
                        <a
                          href={p.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            color: "var(--text-muted)",
                            display: "inline-flex",
                          }}
                          title="Open problem"
                        >
                          <ExternalLink size={13} />
                        </a>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        color: "var(--text-muted)",
                        marginTop: 2,
                      }}
                    >
                      Added by {p.addedBy} ·{" "}
                      {new Date(p.addedAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 600,
                        padding: "2px 8px",
                        borderRadius: 4,
                        background: diffBg(p.difficulty),
                        color: diffColor(p.difficulty),
                      }}
                    >
                      {p.difficulty}
                    </span>
                  </td>
                  <td style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    <span
                      style={{
                        background: "var(--bg-elevated)",
                        border: "1px solid var(--border-muted)",
                        borderRadius: 4,
                        padding: "2px 7px",
                        fontSize: 11,
                      }}
                    >
                      {p.topic}
                    </span>
                  </td>
                  <td>
                    <StatusCell
                      status={p.statuses.Badsha}
                      user="Badsha"
                      problem={p}
                      currentUser={currentUser}
                      onUpdate={(u, s) => onStatusUpdate(p.id, u, s)}
                    />
                  </td>
                  <td>
                    <StatusCell
                      status={p.statuses.Gourav}
                      user="Gourav"
                      problem={p}
                      currentUser={currentUser}
                      onUpdate={(u, s) => onStatusUpdate(p.id, u, s)}
                    />
                  </td>
                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: 4,
                        justifyContent: "flex-end",
                      }}
                    >
                      <button
                        className="btn btn-ghost"
                        style={{ padding: "5px 8px", border: "none" }}
                        onClick={() => onEdit(p)}
                        title="Edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      {deleteConfirm === p.id ? (
                        <button
                          className="btn btn-danger"
                          style={{ padding: "5px 8px", fontSize: 11 }}
                          onClick={() => {
                            onDelete(p.id);
                            setDeleteConfirm(null);
                          }}
                        >
                          Sure?
                        </button>
                      ) : (
                        <button
                          className="btn"
                          style={{
                            padding: "5px 8px",
                            border: "none",
                            background: "none",
                            color: "var(--text-muted)",
                          }}
                          onClick={() => setDeleteConfirm(p.id)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
