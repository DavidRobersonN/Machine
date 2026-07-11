import { useEffect, useMemo, useState } from 'react'

import './LoadCellGauge.css'

type GaugeTick = {
  value: number
  angle: number
  x1: number
  y1: number
  x2: number
  y2: number
  labelX: number
  labelY: number
}

type LoadCellGaugeProps = {
  value: number
  minValue?: number
  maxValue?: number
  unit?: string
  label?: string
}

const START_ANGLE = -130
const END_ANGLE = 130

function clamp(value: number, minValue: number, maxValue: number) {
  return Math.max(minValue, Math.min(maxValue, value))
}

function valueToAngle(value: number, minValue: number, maxValue: number) {
  const safeRange = Math.max(maxValue - minValue, 1)
  const ratio = (clamp(value, minValue, maxValue) - minValue) / safeRange

  return START_ANGLE + ratio * (END_ANGLE - START_ANGLE)
}

function pointFromAngle(angle: number, radius: number) {
  const radians = ((angle - 90) * Math.PI) / 180

  return {
    x: 120 + Math.cos(radians) * radius,
    y: 120 + Math.sin(radians) * radius,
  }
}

export function LoadCellGauge({
  value,
  minValue = 0,
  maxValue = 25,
  unit = 'kg',
  label = 'Peso',
}: LoadCellGaugeProps) {
  const [displayValue, setDisplayValue] = useState(value)

  useEffect(() => {
    let animationFrame = 0

    function animate() {
      setDisplayValue((currentValue) => {
        const difference = value - currentValue

        if (Math.abs(difference) < 0.01) {
          return value
        }

        return currentValue + difference * 0.14
      })

      animationFrame = window.requestAnimationFrame(animate)
    }

    animationFrame = window.requestAnimationFrame(animate)

    return () => window.cancelAnimationFrame(animationFrame)
  }, [value])

  const angle = valueToAngle(displayValue, minValue, maxValue)
  const needleEnd = pointFromAngle(angle, 74)
  const needleBaseLeft = pointFromAngle(angle - 92, 7)
  const needleBaseRight = pointFromAngle(angle + 92, 7)

  const ticks = useMemo<GaugeTick[]>(() => {
    const range = maxValue - minValue
    const step = range <= 2 ? 0.5 : 5
    const values = []

    for (let tickValue = minValue; tickValue <= maxValue; tickValue += step) {
      const tickAngle = valueToAngle(tickValue, minValue, maxValue)
      const outer = pointFromAngle(tickAngle, 94)
      const inner = pointFromAngle(tickAngle, 82)
      const labelPoint = pointFromAngle(tickAngle, 66)

      values.push({
        value: Number(tickValue.toFixed(2)),
        angle: tickAngle,
        x1: outer.x,
        y1: outer.y,
        x2: inner.x,
        y2: inner.y,
        labelX: labelPoint.x,
        labelY: labelPoint.y,
      })
    }

    return values
  }, [minValue, maxValue])

  return (
    <div className="load-cell-gauge">
      <svg
        className="load-cell-gauge__svg"
        viewBox="0 0 240 160"
        role="img"
        aria-label={`${label}: ${displayValue.toFixed(2)} ${unit}`}
      >
        <path
          className="load-cell-gauge__track"
          d="M36 120 A84 84 0 0 1 204 120"
        />
        <path
          className="load-cell-gauge__range"
          d="M36 120 A84 84 0 0 1 204 120"
        />

        {ticks.map((tick) => (
          <g key={tick.value}>
            <line
              className="load-cell-gauge__tick"
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
            />
            <text
              className="load-cell-gauge__tick-label"
              x={tick.labelX}
              y={tick.labelY}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {tick.value.toLocaleString('pt-BR')}
            </text>
          </g>
        ))}

        <polygon
          className="load-cell-gauge__needle"
          points={[
            `${needleEnd.x},${needleEnd.y}`,
            `${needleBaseLeft.x},${needleBaseLeft.y}`,
            `${needleBaseRight.x},${needleBaseRight.y}`,
          ].join(' ')}
        />
        <circle className="load-cell-gauge__hub" cx="120" cy="120" r="10" />
      </svg>

      <div className="load-cell-gauge__readout">
        <span>{label}</span>
        <strong>{displayValue.toFixed(2)} {unit}</strong>
      </div>
    </div>
  )
}
