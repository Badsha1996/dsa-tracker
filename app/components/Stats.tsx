"use client";
import { DSAProblem } from "@/types";
import {
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface StatsProps {
  problems: DSAProblem[];
}

export default function Stats({ problems }: StatsProps) {
  if (problems.length === 0) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "60px 20px",
          color: "var(--text-muted)",
        }}
      >
        <p>No problems added yet. Start adding problems to see stats.</p>
      </div>
    );
  }

  const total = problems.length;

  // Per-user stats
  const userStats = (["Badsha", "Gourav"] as const).map((u) => {
    const done = problems.filter((p) => p.statuses[u].done).length;
    const totalSolves = problems.reduce(
      (acc, p) => acc + (p.statuses[u].solveCount || 0),
      0,
    );
    const easy = problems.filter(
      (p) => p.difficulty === "Easy" && p.statuses[u].done,
    ).length;
    const medium = problems.filter(
      (p) => p.difficulty === "Medium" && p.statuses[u].done,
    ).length;
    const hard = problems.filter(
      (p) => p.difficulty === "Hard" && p.statuses[u].done,
    ).length;
    return {
      user: u,
      done,
      totalSolves,
      easy,
      medium,
      hard,
      pct: Math.round((done / total) * 100),
    };
  });

  // Topic distribution
  const topicMap: Record<string, { Badsha: number; Gourav: number }> = {};
  problems.forEach((p) => {
    if (!topicMap[p.topic]) topicMap[p.topic] = { Badsha: 0, Gourav: 0 };
    if (p.statuses.Badsha.done) topicMap[p.topic].Badsha++;
    if (p.statuses.Gourav.done) topicMap[p.topic].Gourav++;
  });
  const topicData = Object.entries(topicMap)
    .map(([topic, val]) => ({ topic, ...val }))
    .sort((a, b) => b.Badsha + b.Gourav - (a.Badsha + a.Gourav))
    .slice(0, 8);

  // Difficulty breakdown
  const diffData = ["Easy", "Medium", "Hard"].map((d) => ({
    name: d,
    total: problems.filter((p) => p.difficulty === d).length,
    Badsha: problems.filter((p) => p.difficulty === d && p.statuses.Badsha.done)
      .length,
    Gourav: problems.filter((p) => p.difficulty === d && p.statuses.Gourav.done)
      .length,
  }));

  // Both solved
  const bothSolved = problems.filter(
    (p) => p.statuses.Badsha.done && p.statuses.Gourav.done,
  ).length;
  const onlyBadsha = problems.filter(
    (p) => p.statuses.Badsha.done && !p.statuses.Gourav.done,
  ).length;
  const onlyGourav = problems.filter(
    (p) => !p.statuses.Badsha.done && p.statuses.Gourav.done,
  ).length;
  const neitherSolved = problems.filter(
    (p) => !p.statuses.Badsha.done && !p.statuses.Gourav.done,
  ).length;

  const overlapData = [
    { name: "Both Solved", value: bothSolved, color: "#BC8CFF" },
    { name: "Only Badsha", value: onlyBadsha, color: "#58A6FF" },
    { name: "Only Gourav", value: onlyGourav, color: "#3FB950" },
    { name: "Neither", value: neitherSolved, color: "#30363D" },
  ].filter((d) => d.value > 0);

  // const COLORS_DIFF = { Easy: "#3FB950", Medium: "#F0883E", Hard: "#F85149" };

  const CardStyle = {
    background: "var(--bg-card)",
    border: "1px solid var(--border)",
    borderRadius: 10,
    padding: 20,
  };

  const CircleProgress = ({
    user,
    stats,
  }: {
    user: string;
    stats: (typeof userStats)[0];
  }) => {
    const color = user === "Badsha" ? "#58A6FF" : "#3FB950";
    const radius = 56;
    const circumference = 2 * Math.PI * radius;
    const dashOffset = circumference - (stats.pct / 100) * circumference;

    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          flex: 1,
        }}
      >
        <svg width={140} height={140} viewBox="0 0 140 140">
          <circle
            cx={70}
            cy={70}
            r={radius}
            fill="none"
            stroke="var(--bg-elevated)"
            strokeWidth={10}
          />
          <circle
            cx={70}
            cy={70}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={10}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
            transform="rotate(-90 70 70)"
            style={{ transition: "stroke-dashoffset 0.8s ease" }}
          />
          <text
            x={70}
            y={65}
            textAnchor="middle"
            fontSize={20}
            fontWeight={700}
            fill={color}
          >
            {stats.pct}%
          </text>
          <text
            x={70}
            y={83}
            textAnchor="middle"
            fontSize={11}
            fill="var(--text-muted)"
          >
            {stats.done}/{total}
          </text>
        </svg>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color }}>{user}</div>
          <div
            style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}
          >
            {stats.totalSolves} total solves
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {[
            ["Easy", stats.easy, "#3FB950"],
            ["Med", stats.medium, "#F0883E"],
            ["Hard", stats.hard, "#F85149"],
          ].map(([l, v, c]) => (
            <div key={String(l)} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: String(c) }}>
                {String(v)}
              </div>
              <div style={{ fontSize: 10, color: "var(--text-muted)" }}>
                {String(l)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const tooltipStyle = {
    contentStyle: {
      background: "var(--bg-elevated)",
      border: "1px solid var(--border)",
      borderRadius: 8,
      fontSize: 12,
    },
    itemStyle: { color: "var(--text-primary)" },
    labelStyle: { color: "var(--text-secondary)" },
  };

  return (
    <div
      style={{
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/*  ********** Head to Head **********  */}
      <div style={{ ...CardStyle }}>
        <h3
          style={{
            margin: "0 0 20px",
            fontSize: 14,
            fontWeight: 700,
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
          }}
        >
          Head to Head Progress
        </h3>
        <div
          style={{
            display: "flex",
            justifyContent: "space-around",
            flexWrap: "wrap",
            gap: 20,
          }}
        >
          {userStats.map((s) => (
            <CircleProgress key={s.user} user={s.user} stats={s} />
          ))}
        </div>
      </div>

      {/* ********** 2-col row  ********** */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
        {/* Difficulty breakdown */}
        <div style={{ ...CardStyle }}>
          <h3
            style={{
              margin: "0 0 16px",
              fontSize: 14,
              fontWeight: 700,
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
            }}
          >
            By Difficulty
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={diffData} barCategoryGap="30%">
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-muted)"
              />
              <XAxis
                dataKey="name"
                tick={{ fill: "var(--text-muted)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--text-muted)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip {...tooltipStyle} />
              <Bar
                dataKey="Badsha"
                fill="#58A6FF"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
              <Bar
                dataKey="Gourav"
                fill="#3FB950"
                radius={[4, 4, 0, 0]}
                maxBarSize={28}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Overlap Pie */}
        <div style={{ ...CardStyle }}>
          <h3
            style={{
              margin: "0 0 16px",
              fontSize: 14,
              fontWeight: 700,
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: "0.07em",
            }}
          >
            Problem Overlap
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={overlapData}
                dataKey="value"
                cx="50%"
                cy="50%"
                outerRadius={75}
                innerRadius={40}
                paddingAngle={3}
              >
                {overlapData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                {...tooltipStyle}
                formatter={(val, name) => [`${val} problems`, name]}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/*  **********Topic Breakdown  ********** */}
      <div style={{ ...CardStyle }}>
        <h3
          style={{
            margin: "0 0 16px",
            fontSize: 14,
            fontWeight: 700,
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: "0.07em",
          }}
        >
          Solved by Topic
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={topicData} layout="vertical" barCategoryGap="25%">
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--border-muted)"
              horizontal={false}
            />
            <XAxis
              type="number"
              tick={{ fill: "var(--text-muted)", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              dataKey="topic"
              type="category"
              width={100}
              tick={{ fill: "var(--text-muted)", fontSize: 12 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip {...tooltipStyle} />
            <Bar
              dataKey="Badsha"
              fill="#58A6FF"
              radius={[0, 4, 4, 0]}
              maxBarSize={16}
            />
            <Bar
              dataKey="Gourav"
              fill="#3FB950"
              radius={[0, 4, 4, 0]}
              maxBarSize={16}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
