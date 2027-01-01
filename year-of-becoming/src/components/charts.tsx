"use client";

export function Ring({ value, label, size = 168 }: { value: number; label: string; size?: number }) {
  const stroke = 12;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (Math.max(0, Math.min(100, value)) / 100) * circ;
  return (
    <div style={{ width: size, height: size, position: "relative" }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(165,107,120,0.14)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#a56b78"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 700ms ease" }}
        />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", textAlign: "center" }}>
        <div>
          <div className="serif" style={{ fontSize: size > 120 ? 36 : 22 }}>{value}%</div>
          <div className="muted" style={{ fontSize: 12 }}>{label}</div>
        </div>
      </div>
    </div>
  );
}

export function MonthBars({ values }: { values: { label: string; value: number }[] }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${values.length}, 1fr)`, gap: 8, alignItems: "end", height: 150 }}>
      {values.map((item) => (
        <div key={item.label} style={{ display: "grid", gap: 6, justifyItems: "center" }}>
          <div className="month-track">
            <div
              title={`${item.label}: ${item.value}%`}
              style={{
                width: "100%",
                height: `${Math.max(6, item.value)}%`,
                borderRadius: 10,
                background: "linear-gradient(180deg, #e7c3c8, #c4a574)",
                transition: "height 500ms ease",
              }}
            />
          </div>
          <span className="muted" style={{ fontSize: 11 }}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Radar({ values }: { values: { label: string; value: number }[] }) {
  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const radius = 92;
  const point = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / values.length - Math.PI / 2;
    const r = radius * (value / 100);
    return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
  };
  const polygon = values.map((item, index) => point(index, item.value).join(",")).join(" ");
  return (
    <svg width="100%" viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Life balance">
      {[0.33, 0.66, 1].map((ring) => (
        <polygon
          key={ring}
          fill="none"
          stroke="rgba(165,107,120,0.18)"
          points={values
            .map((_, index) => {
              const angle = (Math.PI * 2 * index) / values.length - Math.PI / 2;
              return `${cx + Math.cos(angle) * radius * ring},${cy + Math.sin(angle) * radius * ring}`;
            })
            .join(" ")}
        />
      ))}
      <polygon points={polygon} fill="rgba(231,195,200,0.45)" stroke="#a56b78" strokeWidth="2" />
      {values.map((item, index) => {
        const angle = (Math.PI * 2 * index) / values.length - Math.PI / 2;
        const x = cx + Math.cos(angle) * (radius + 28);
        const y = cy + Math.sin(angle) * (radius + 28);
        return (
          <text key={item.label} x={x} y={y} textAnchor="middle" fontSize="11" fill="#7d6d72">
            {item.label}
          </text>
        );
      })}
    </svg>
  );
}
