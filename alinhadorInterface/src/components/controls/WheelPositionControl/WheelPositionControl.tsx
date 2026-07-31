import { useEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { useMachineContext } from '../../../context/useMachineContext'
import {
  angleToSpoke,
  getWheelReferenceAngle,
  normalizeDegrees,
} from '../../../utils/wheelReference'

import './WheelPositionControl.css'

const WHEEL_ANGLE_SMOOTHING_MS = 45
const WHEEL_ANGLE_SNAP_DELTA = 0.03

function getShortestAngleDelta(fromAngle: number, toAngle: number) {
  return ((toAngle - fromAngle + 540) % 360) - 180
}

export function WheelPositionControl() {
  const { state, sendCommand } = useMachineContext()

  const [spokeInput, setSpokeInput] = useState('1')
  const wheelVisualAngle = getWheelReferenceAngle(state)
  const [displayedWheelAngle, setDisplayedWheelAngle] = useState(
    wheelVisualAngle,
  )
  const displayedWheelAngleRef = useRef(wheelVisualAngle)
  const targetWheelAngleRef = useRef(wheelVisualAngle)
  const animationFrameRef = useRef<number | null>(null)
  const lastAnimationTimeRef = useRef<number | null>(null)

  const currentAngle = state.wheel_current_angle
  const targetAngle = state.wheel_target_angle
  const currentSpoke = state.wheel_current_spoke
  const targetSpoke = state.wheel_target_spoke
  const totalSpokes = state.wheel_total_spokes
  const isPositioning = state.wheel_is_positioning
  const isFreeRunning = state.wheel_is_running && !isPositioning
  const shouldShowTargetMarker = !isFreeRunning && targetSpoke !== null
  const targetMarkerAngle =
    targetAngle !== null ? normalizeDegrees(targetAngle) : null

  useEffect(() => {
    targetWheelAngleRef.current = normalizeDegrees(wheelVisualAngle)

    if (animationFrameRef.current !== null) {
      return undefined
    }

    function animate(timestamp: number) {
      if (lastAnimationTimeRef.current === null) {
        lastAnimationTimeRef.current = timestamp
      }

      const elapsedTime = timestamp - lastAnimationTimeRef.current
      lastAnimationTimeRef.current = timestamp

      const currentDisplayedAngle = displayedWheelAngleRef.current
      const targetDisplayedAngle = targetWheelAngleRef.current
      const delta = getShortestAngleDelta(
        currentDisplayedAngle,
        targetDisplayedAngle,
      )

      if (Math.abs(delta) <= WHEEL_ANGLE_SNAP_DELTA) {
        displayedWheelAngleRef.current = targetDisplayedAngle
        setDisplayedWheelAngle(targetDisplayedAngle)
        animationFrameRef.current = null
        lastAnimationTimeRef.current = null

        return
      }

      const smoothing = 1 - Math.exp(
        -elapsedTime / WHEEL_ANGLE_SMOOTHING_MS,
      )
      const nextAngle = normalizeDegrees(
        currentDisplayedAngle + delta * smoothing,
      )

      displayedWheelAngleRef.current = nextAngle
      setDisplayedWheelAngle(nextAngle)

      animationFrameRef.current = window.requestAnimationFrame(animate)
    }

    animationFrameRef.current = window.requestAnimationFrame(animate)

    return undefined
  }, [wheelVisualAngle])

  useEffect(() => {
    return () => {
      if (animationFrameRef.current !== null) {
        window.cancelAnimationFrame(animationFrameRef.current)
      }
    }
  }, [])

  const degreesPerSpoke = totalSpokes > 0 ? 360 / totalSpokes : 0
  // A roda gira como conjunto. O azul e a marca fisica presa na roda.
  const targetMarkerPosition =
    targetMarkerAngle !== null && shouldShowTargetMarker
      ? (() => {
          const angle = targetMarkerAngle - 90
          const radians = (angle * Math.PI) / 180

          return {
            innerX: 100 + 24 * Math.cos(radians),
            innerY: 100 + 24 * Math.sin(radians),
            outerX: 100 + 76 * Math.cos(radians),
            outerY: 100 + 76 * Math.sin(radians),
            markerX: 100 + 82 * Math.cos(radians),
            markerY: 100 + 82 * Math.sin(radians),
          }
        })()
      : null

  const spokeMarkers = useMemo(() => {
    const safeTotalSpokes = totalSpokes > 0 ? totalSpokes : 36
    const safeDegreesPerSpoke = 360 / safeTotalSpokes

    const center = 100
    const outerRadius = 76
    const innerRadius = 24

    return Array.from({ length: safeTotalSpokes }, (_, index) => {
      const spokeNumber = index + 1

      const angleDegrees = index * safeDegreesPerSpoke - 90
      const angleRadians = (angleDegrees * Math.PI) / 180

      const outerX = center + outerRadius * Math.cos(angleRadians)
      const outerY = center + outerRadius * Math.sin(angleRadians)

      const innerX = center + innerRadius * Math.cos(angleRadians)
      const innerY = center + innerRadius * Math.sin(angleRadians)

      return {
        spokeNumber,
        outerX,
        outerY,
        innerX,
        innerY,
      }
    })
  }, [totalSpokes])

  function handleGoToSpoke() {
    const spoke = Number(spokeInput)

    if (Number.isNaN(spoke)) {
      return
    }

    sendCommand({
      action: 'motor_roda_go_to_spoke',
      spoke,
    })
  }

  function handleNextSpoke() {
    sendCommand({
      action: 'motor_roda_next_spoke',
    })
  }

  function handlePreviousSpoke() {
    sendCommand({
      action: 'motor_roda_previous_spoke',
    })
  }

  function handleGoToSpokeNumber(spoke: number) {
    setSpokeInput(String(spoke))

    sendCommand({
      action: 'motor_roda_go_to_spoke',
      spoke,
    })
  }

  function handleWheelGraphClick(event: MouseEvent<SVGSVGElement>) {
    const svgElement = event.currentTarget
    const screenMatrix = svgElement.getScreenCTM()

    if (screenMatrix === null || totalSpokes < 1) {
      return
    }

    const point = svgElement.createSVGPoint()
    point.x = event.clientX
    point.y = event.clientY

    const svgPoint = point.matrixTransform(screenMatrix.inverse())
    const deltaX = svgPoint.x - 100
    const deltaY = svgPoint.y - 100
    const distanceFromCenter = Math.hypot(deltaX, deltaY)

    if (distanceFromCenter < 22 || distanceFromCenter > 92) {
      return
    }

    const clickedVisualAngle = normalizeDegrees(
      Math.atan2(deltaY, deltaX) * (180 / Math.PI) + 90,
    )
    // O clique usa a regua fixa do grafico: 0 em cima, 90 direita,
    // 180 embaixo e 270 esquerda.
    const spoke = angleToSpoke(clickedVisualAngle, totalSpokes)

    handleGoToSpokeNumber(spoke)
  }

  return (
    <section className="wheel-position-control">
      <header className="wheel-position-control__header">
        <div>
          <h2>📍 Posição da roda</h2>
          <p>Controle a roda por ângulo ou pelo número do raio.</p>
        </div>

        <span
          className={
            isPositioning
              ? 'wheel-position-control__status wheel-position-control__status--moving'
              : 'wheel-position-control__status wheel-position-control__status--stopped'
          }
        >
          {isPositioning ? 'Movendo' : 'Posicionado'}
        </span>
      </header>

      <div className="wheel-position-control__layout">
        <div className="wheel-position-control__wheel-preview">
          <svg
            className="wheel-position-control__wheel-svg"
            viewBox="0 0 200 200"
            role="button"
            tabIndex={0}
            aria-label={`Roda com ${totalSpokes} raios. Clique em um ponto para ir ao raio.`}
            onClick={handleWheelGraphClick}
          >
            <g
              className="wheel-position-control__wheel-rotor"
              transform={`rotate(${displayedWheelAngle} 100 100)`}
            >
              <circle
                className="wheel-position-control__wheel-outer"
                cx="100"
                cy="100"
                r="76"
              />

              <circle
                className="wheel-position-control__wheel-inner"
                cx="100"
                cy="100"
                r="24"
              />

              {spokeMarkers.map((marker) => (
                <line
                  key={`line-${marker.spokeNumber}`}
                  className="wheel-position-control__wheel-spoke"
                  x1={marker.innerX}
                  y1={marker.innerY}
                  x2={marker.outerX}
                  y2={marker.outerY}
                />
              ))}

              {spokeMarkers.map((marker) => (
                <g
                  key={`marker-${marker.spokeNumber}`}
                  className="wheel-position-control__wheel-spoke-target"
                >
                  <title>{`Raio ${marker.spokeNumber}`}</title>
                  <circle
                    className="wheel-position-control__wheel-marker-hit-area"
                    cx={marker.outerX}
                    cy={marker.outerY}
                    r="8"
                  />
                  <circle
                    className="wheel-position-control__wheel-marker"
                    cx={marker.outerX}
                    cy={marker.outerY}
                    r="3"
                  />
                </g>
              ))}

              <line
                className="wheel-position-control__wheel-current-line"
                x1="100"
                y1="76"
                x2="100"
                y2="24"
              />

              <circle
                className="wheel-position-control__wheel-current-reference"
                cx="100"
                cy="18"
                r="5"
              />
            </g>

            {targetMarkerPosition !== null && (
              <>
                <line
                  className="wheel-position-control__wheel-target-line"
                  x1={targetMarkerPosition.innerX}
                  y1={targetMarkerPosition.innerY}
                  x2={targetMarkerPosition.outerX}
                  y2={targetMarkerPosition.outerY}
                />

                <circle
                  className="wheel-position-control__wheel-target-reference"
                  cx={targetMarkerPosition.markerX}
                  cy={targetMarkerPosition.markerY}
                  r="5"
                />
              </>
            )}

            <text
              className="wheel-position-control__wheel-angle-label"
              x="100"
              y="4"
              textAnchor="middle"
            >
              0°
            </text>

            <text
              className="wheel-position-control__wheel-angle-label"
              x="188"
              y="104"
              textAnchor="middle"
            >
              90°
            </text>

            <text
              className="wheel-position-control__wheel-angle-label"
              x="100"
              y="196"
              textAnchor="middle"
            >
              180°
            </text>

            <text
              className="wheel-position-control__wheel-angle-label"
              x="12"
              y="104"
              textAnchor="middle"
            >
              270°
            </text>

            <g className="wheel-position-control__wheel-zero-reference">
              <title>{`Raio atual ${currentSpoke}`}</title>
              <circle cx="100" cy="13" r="10" />
              <text x="100" y="16" textAnchor="middle">
                {currentSpoke}
              </text>
            </g>
          </svg>

          <div className="wheel-position-control__wheel-legend">
            <span>
              <i className="wheel-position-control__legend-dot wheel-position-control__legend-dot--current" />
              Raio marcado
            </span>

            <span>
              <i className="wheel-position-control__legend-dot wheel-position-control__legend-dot--target" />
              Raio alvo
            </span>
          </div>
        </div>

        <div className="wheel-position-control__panel">
          <div className="wheel-position-control__summary">
            <div className="wheel-position-control__card">
              <span className="wheel-position-control__label">
                Ângulo atual
              </span>
              <strong>{currentAngle.toFixed(2)}°</strong>
            </div>

            <div className="wheel-position-control__card">
              <span className="wheel-position-control__label">
                Raio atual
              </span>
              <strong>
                {currentSpoke} / {totalSpokes}
              </strong>
            </div>

            <div className="wheel-position-control__card">
              <span className="wheel-position-control__label">Alvo</span>
              <strong>
                {targetAngle !== null ? `${targetAngle.toFixed(2)}°` : '-'}
              </strong>
              <small>
                {targetSpoke !== null ? `Raio ${targetSpoke}` : 'Sem alvo'}
              </small>
            </div>
          </div>

          <div className="wheel-position-control__actions">
            <button
              type="button"
              className="wheel-position-control__button"
              onClick={handlePreviousSpoke}
            >
              ⬅️ Raio anterior
            </button>

            <button
              type="button"
              className="wheel-position-control__button"
              onClick={handleNextSpoke}
            >
              Próximo raio
            </button>
          </div>

          <div className="wheel-position-control__forms">
            <div className="wheel-position-control__form-card">
              <label htmlFor="wheel-spoke-input">Ir para raio</label>

              <div className="wheel-position-control__input-row">
                <input
                  id="wheel-spoke-input"
                  type="number"
                  value={spokeInput}
                  min={1}
                  max={totalSpokes}
                  onChange={(event) => setSpokeInput(event.target.value)}
                />

                <button type="button" onClick={handleGoToSpoke}>
                  Ir para raio
                </button>
              </div>

              <small>Informe um raio entre 1 e {totalSpokes}.</small>
            </div>
          </div>

          <div className="wheel-position-control__info">
            {totalSpokes} raios • {degreesPerSpoke.toFixed(2)}° por raio
          </div>
        </div>
      </div>
    </section>
  )
}
