"use client";
import { useState } from "react";
import { verifyPassword } from "@/lib/auth";
import { UserName } from "@/types";
import { Lock, User, Code2, Eye, EyeOff } from "lucide-react";

interface LoginProps {
  onLogin: (user: UserName) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [username, setUsername] = useState<UserName | "">("");
  const [password, setPassword] = useState<string>("");
  const [showPass, setShowPass] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async () => {
    if (!username) {
      setError("Select a user");
      return;
    }
    if (!password) {
      setError("Enter your password");
      return;
    }
    setLoading(true);
    setError("");
    const ok = await verifyPassword(username, password);
    setLoading(false);
    if (ok) {
      onLogin(username);
    } else {
      setError("Wrong password. Try again.");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg-base)",
      }}
    >
      <div
        className="animate-fade-in"
        style={{ width: "100%", maxWidth: 400, padding: "0 16px" }}
      >
        {/* *********** Logo *********** */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              background: "rgba(88,166,255,0.1)",
              border: "1px solid rgba(88,166,255,0.3)",
              borderRadius: 14,
              marginBottom: 16,
            }}
          >
            <Code2 size={28} color="var(--accent-blue)" />
          </div>
          <h1
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "var(--text-primary)",
              margin: "0 0 4px",
            }}
          >
            DSA Tracker
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0 }}>
            Badsha & Gourav's Problem Log
          </p>
        </div>

        {/* *********** Card *********** */}
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: 28,
          }}
        >
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--text-secondary)",
                marginBottom: 6,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              <User size={12} style={{ display: "inline", marginRight: 5 }} />
              Who are you?
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: 8,
              }}
            >
              {(["Badsha", "Gourav"] as UserName[]).map((u) => (
                <button
                  key={u}
                  onClick={() => {
                    setUsername(u);
                    setError("");
                  }}
                  className="btn"
                  style={{
                    justifyContent: "center",
                    background:
                      username === u
                        ? u === "Badsha"
                          ? "rgba(88,166,255,0.15)"
                          : "rgba(63,185,80,0.15)"
                        : "var(--bg-base)",
                    border: `1px solid ${username === u ? (u === "Badsha" ? "rgba(88,166,255,0.5)" : "rgba(63,185,80,0.5)") : "var(--border)"}`,
                    color:
                      username === u
                        ? u === "Badsha"
                          ? "var(--accent-blue)"
                          : "var(--accent-green)"
                        : "var(--text-secondary)",
                    fontWeight: username === u ? 600 : 400,
                  }}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                fontWeight: 600,
                color: "var(--text-secondary)",
                marginBottom: 6,
                letterSpacing: "0.05em",
                textTransform: "uppercase",
              }}
            >
              <Lock size={12} style={{ display: "inline", marginRight: 5 }} />
              Password
            </label>
            <div style={{ position: "relative" }}>
              <input
                type={showPass ? "text" : "password"}
                className="dsa-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                style={{ paddingRight: 40 }}
              />
              <button
                onClick={() => setShowPass((p) => !p)}
                style={{
                  position: "absolute",
                  right: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--text-muted)",
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {error && (
            <div
              style={{
                background: "rgba(248,81,73,0.1)",
                border: "1px solid rgba(248,81,73,0.3)",
                borderRadius: 6,
                padding: "8px 12px",
                marginBottom: 14,
                fontSize: 13,
                color: "var(--accent-red)",
              }}
            >
              {error}
            </div>
          )}

          <button
            className="btn btn-primary"
            style={{
              width: "100%",
              justifyContent: "center",
              padding: "10px",
              fontSize: 14,
            }}
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Verifying..." : "Sign In →"}
          </button>

          <div>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Username : Gourav
            </span>
          </div>

          <div>
            <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
              Password : Gourav@456 for Guest User
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
