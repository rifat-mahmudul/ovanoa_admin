"use client";

import React from "react";

interface LineSeries {
  label: string;
  color: string;
  dashed?: boolean;
  values: number[];
}

interface DualLineChartProps {
  labels: string[];
  series: LineSeries[];
  height?: number;
}

export function DualLineChart({
  labels,
  series,
  height = 260,
}: DualLineChartProps) {
  const width = 760;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 36;

  const allValues = series.flatMap((s) => s.values);
  const maxVal = Math.max(...allValues, 4);
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const getX = (i: number) =>
    labels.length <= 1
      ? padLeft + chartW / 2
      : padLeft + (i / (labels.length - 1)) * chartW;
  const getY = (v: number) => padTop + chartH - (v / maxVal) * chartH;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[480px] h-auto"
      >
        {gridTicks.map((t) => {
          const y = padTop + chartH * (1 - t);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                x2={width - padRight}
                y1={y}
                y2={y}
                stroke="#e5e7eb"
                strokeDasharray="4 4"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#6b7280"
              >
                {Math.round(maxVal * t)}
              </text>
            </g>
          );
        })}

        {labels.map((label, i) => (
          <text
            key={`${label}-${i}`}
            x={getX(i)}
            y={height - 10}
            textAnchor="middle"
            fontSize="11"
            fill="#6b7280"
          >
            {label}
          </text>
        ))}

        {series.map((s) => {
          if (s.values.length === 0) return null;
          const d = s.values
            .map((v, i) => `${i === 0 ? "M" : "L"} ${getX(i)} ${getY(v)}`)
            .join(" ");
          return (
            <g key={s.label}>
              <path
                d={d}
                fill="none"
                stroke={s.color}
                strokeWidth="2.5"
                strokeDasharray={s.dashed ? "6 5" : undefined}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {s.values.map((v, i) => (
                <circle
                  key={`${s.label}-${i}`}
                  cx={getX(i)}
                  cy={getY(v)}
                  r="3.5"
                  fill={s.color}
                />
              ))}
            </g>
          );
        })}
      </svg>

      <div className="flex items-center justify-center gap-6 mt-2">
        {series.map((s) => (
          <div key={s.label} className="flex items-center gap-2 text-xs text-gray-600">
            <span
              className="inline-block w-4 h-0.5 rounded"
              style={{ backgroundColor: s.color }}
            />
            <span>{s.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
