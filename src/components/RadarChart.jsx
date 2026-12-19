import React, { useState } from 'react';

export default function RadarChart({ competencies = [] }) {
  const [activeIdx, setActiveIdx] = useState(-1);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  if (!competencies.length) return null;

  const cx = 250;
  const cy = 250;
  const chartRadius = 155;
  const labelRadius = 188;
  const gridLevels = [0.2, 0.4, 0.6, 0.8, 1.0];
  const numAxes = competencies.length;
  const angleStep = (2 * Math.PI) / numAxes;
  const startAngle = -Math.PI / 2;

  const getAngle = (i) => startAngle + i * angleStep;
  const getPoint = (angle, r) => ({
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  });

  const dataPoints = competencies.map((c, i) => {
    const score = Math.max(0, Math.min(100, Number(c.score) || 0));
    const angle = getAngle(i);
    const r = (score / 100) * chartRadius;
    return { ...getPoint(angle, r), angle, score, idx: i };
  });

  const polygonPoints = dataPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const activeComp = activeIdx >= 0 ? competencies[activeIdx] : null;

  const updateTooltip = (e) => {
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const left = Math.min(Math.max(16, clientX + 18), window.innerWidth - 305);
    const top = Math.min(Math.max(16, clientY - 60), window.innerHeight - 210);
    setTooltipPos({ x: left, y: top });
  };

  return (
    <div className="radar-chart-wrapper">
      <div className="radar-chart-container">
        <svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
          {gridLevels.map((lvl) => {
            const pts = competencies
              .map((_, i) => {
                const pt = getPoint(getAngle(i), chartRadius * lvl);
                return `${pt.x},${pt.y}`;
              })
              .join(' ');
            return (
              <polygon
                key={lvl}
                points={pts}
                className="radar-grid-polygon"
                strokeOpacity={lvl === 1 ? 0.22 : undefined}
              />
            );
          })}

          {competencies.map((_, i) => {
            const outer = getPoint(getAngle(i), chartRadius);
            return (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                className={`radar-axis-line${activeIdx === i ? ' highlighted' : ''}`}
              />
            );
          })}

          <polygon points={polygonPoints} className="radar-data-polygon" />

          {dataPoints.map((dp) => (
            <g key={dp.idx}>
              <circle
                cx={dp.x}
                cy={dp.y}
                r={activeIdx === dp.idx ? 7 : 5}
                className={`radar-data-dot${activeIdx >= 0 && activeIdx !== dp.idx ? ' dimmed' : ''}`}
              />
              <circle
                cx={dp.x}
                cy={dp.y}
                r={18}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={(e) => {
                  setActiveIdx(dp.idx);
                  updateTooltip(e);
                }}
                onMouseMove={updateTooltip}
                onMouseLeave={() => setActiveIdx(-1)}
                onTouchStart={(e) => {
                  setActiveIdx((prev) => (prev === dp.idx ? -1 : dp.idx));
                  updateTooltip(e);
                }}
              />
            </g>
          ))}

          {competencies.map((comp, i) => {
            const angle = getAngle(i);
            const pt = getPoint(angle, labelRadius);
            const deg = ((angle * 180) / Math.PI + 360) % 360;
            let anchor = 'middle';
            let dx = '0';
            let dy = '0';

            if (deg > 300 || deg < 60) {
              dy = '-0.35em';
            } else if (deg >= 60 && deg < 130) {
              anchor = 'start';
              dx = '0.5em';
            } else if (deg >= 130 && deg < 230) {
              dy = '1em';
            } else {
              anchor = 'end';
              dx = '-0.5em';
            }

            return (
              <text
                key={comp.name}
                x={pt.x}
                y={pt.y}
                dx={dx}
                dy={dy}
                textAnchor={anchor}
                dominantBaseline="central"
                className={`radar-label${
                  activeIdx === i ? ' highlighted' : activeIdx >= 0 ? ' dimmed' : ''
                }`}
                onMouseEnter={(e) => {
                  setActiveIdx(i);
                  updateTooltip(e);
                }}
                onMouseMove={updateTooltip}
                onMouseLeave={() => setActiveIdx(-1)}
              >
                {comp.name}
              </text>
            );
          })}
        </svg>
      </div>

      {activeComp && (
        <div
          className="radar-tooltip"
          style={{ left: `${tooltipPos.x}px`, top: `${tooltipPos.y}px` }}
        >
          <div className="radar-tooltip-skill-name">{activeComp.name}</div>
          <div className="radar-tooltip-score">
            {activeComp.score}
            <span>/100</span>
          </div>
          <p className="radar-tooltip-desc">{activeComp.description}</p>
          <ul className="radar-tooltip-achievements">
            {(activeComp.achievements || []).map((a, idx) => (
              <li key={`${a}-${idx}`}>{a}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
