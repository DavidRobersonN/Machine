import { useState } from 'react'

import { useMachineContext } from '../../../context/useMachineContext'
import { LoadCellRealtimePanel } from '../../LoadCellRealtimePanel/LoadCellRealtimePanel'
import { SpokeTensionCylinderControl } from '../../SpokeTensionCylinderControl/SpokeTensionCylinderControl'

import './LoadCellScreen.css'

const DEFAULT_DISPLAY_ZERO_DEADBAND_GRAMS = 200
const LOAD_CELL_DISPLAY_MAX_KG = 2

function formatKg(value: number) {
  return `${value.toFixed(2)} kg`
}

function formatPreciseKg(value: number) {
  return `${value.toFixed(6)} kg`
}

export function LoadCellScreen() {
  const { state, sendCommand } = useMachineContext()
  const [calibrationFactor, setCalibrationFactor] = useState(
    String(state.load_cell_calibration_factor),
  )
  const [zeroDeadbandGrams, setZeroDeadbandGrams] = useState(
    state.load_cell_zero_deadband_grams,
  )

  function handleSaveCalibration() {
    const factor = Number(calibrationFactor)

    if (!Number.isFinite(factor)) {
      return
    }

    sendCommand({
      action: 'load_cell_set_calibration',
      factor,
      zero_deadband_grams: safeZeroDeadbandGrams,
    })
  }

  const safeZeroDeadbandGrams = Number.isFinite(zeroDeadbandGrams)
    ? Math.max(0, zeroDeadbandGrams)
    : DEFAULT_DISPLAY_ZERO_DEADBAND_GRAMS
  const zeroDeadbandKg = safeZeroDeadbandGrams / 1000
  const absoluteKg = Math.abs(state.load_cell_kg)
  const displayKg = absoluteKg < zeroDeadbandKg ? 0 : absoluteKg
  const currentKg = Math.max(0, Math.min(LOAD_CELL_DISPLAY_MAX_KG, displayKg))
  const calibrationMagnitude = Math.abs(state.load_cell_calibration_factor)
  const rawEstimatedKg =
    calibrationMagnitude > 0
      ? Math.abs(state.load_cell_raw) / calibrationMagnitude
      : 0
  const rawPointsPerKg =
    calibrationMagnitude > 0
      ? Math.round(calibrationMagnitude)
      : 0

  return (
    <div className="screen-page load-cell-screen">
      <header className="load-cell-header">
        <div>
          <span className="load-cell-kicker">JY-S60</span>
          <h2 className="screen-page-title">Célula de carga</h2>
          <p>Leitura individual da célula de carga em kilos.</p>
        </div>

        <div className="load-cell-header__controls">
          <div className="load-cell-status">
            <span>Leitura serial</span>
            <strong>{state.is_load_cell_reading ? 'Ativa' : 'Parada'}</strong>
            <small>{formatKg(currentKg)}</small>
          </div>
        </div>
      </header>

      <LoadCellRealtimePanel />

      <SpokeTensionCylinderControl
        title="Pistoes dos raios"
        actionLabel="Acionar pistoes"
        activeLabel="Pistoes acionados"
        inactiveLabel="Pistoes recuados"
      />

      <section className="load-cell-calibration">
        <div>
          <span>Modulo pronto</span>
          <strong
            className={
              state.load_cell_ready
                ? 'load-cell-calibration__ok'
                : 'load-cell-calibration__danger'
            }
          >
            {state.load_cell_ready ? 'Sim' : 'Nao'}
          </strong>
        </div>

        <div>
          <span>Bruto analogico</span>
          <strong>{state.load_cell_raw}</strong>
        </div>

        <div>
          <span>Kg calculado</span>
          <strong>{formatPreciseKg(state.load_cell_kg)}</strong>
        </div>

        <div>
          <span>Kg estimado bruto</span>
          <strong>{formatPreciseKg(rawEstimatedKg)}</strong>
        </div>

        <div>
          <span>Fator de calibração</span>
          <strong>{state.load_cell_calibration_factor.toFixed(4)}</strong>
        </div>

        <div>
          <span>Bruto para 1 kg</span>
          <strong>{rawPointsPerKg}</strong>
        </div>

        <label>
          <span>Margem zero (g)</span>
          <input
            type="number"
            value={zeroDeadbandGrams}
            min="0"
            step="10"
            onChange={(event) => {
              setZeroDeadbandGrams(Number(event.target.value))
            }}
          />
        </label>

        <label>
          <span>Novo fator</span>
          <input
            type="number"
            value={calibrationFactor}
            step="0.01"
            onChange={(event) => setCalibrationFactor(event.target.value)}
          />
        </label>

        <button
          type="button"
          className="load-cell-button load-cell-button--primary"
          onClick={handleSaveCalibration}
        >
          Salvar no banco
        </button>
      </section>
    </div>
  )
}
