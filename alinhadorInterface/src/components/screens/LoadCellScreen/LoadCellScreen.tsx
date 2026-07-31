import { useEffect, useRef, useState } from 'react'

import { useMachineContext } from '../../../context/useMachineContext'
import { LoadCellGauge } from '../../LoadCellGauge/LoadCellGauge'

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
  const [rawHistory, setRawHistory] = useState<number[]>([])
  const [lastReadingAt, setLastReadingAt] = useState<Date | null>(null)
  const [zeroDeadbandGrams, setZeroDeadbandGrams] = useState(
    state.load_cell_zero_deadband_grams,
  )
  const lastReadingSignatureRef = useRef('')

  useEffect(() => {
    setCalibrationFactor(String(state.load_cell_calibration_factor))
  }, [state.load_cell_calibration_factor])

  useEffect(() => {
    setZeroDeadbandGrams(state.load_cell_zero_deadband_grams)
  }, [state.load_cell_zero_deadband_grams])

  useEffect(() => {
    const readingSignature = [
      state.load_cell_kg,
      state.load_cell_raw,
      state.load_cell_ready,
      state.is_load_cell_reading,
    ].join('|')

    if (readingSignature !== lastReadingSignatureRef.current) {
      lastReadingSignatureRef.current = readingSignature
      setLastReadingAt(new Date())
    }
  }, [
    state.is_load_cell_reading,
    state.load_cell_kg,
    state.load_cell_raw,
    state.load_cell_ready,
  ])

  useEffect(() => {
    sendCommand({ action: 'load_cell_status' })
  }, [sendCommand])

  useEffect(() => {
    setRawHistory((currentHistory) => [
      state.load_cell_raw,
      ...currentHistory,
    ].slice(0, 12))
  }, [state.load_cell_raw])

  function handleStartReading() {
    sendCommand({ action: 'load_cell_start_reading' })
  }

  function handleStopReading() {
    sendCommand({ action: 'load_cell_stop_reading' })
  }

  function handleTare() {
    sendCommand({ action: 'load_cell_tare' })
  }

  function handleReadRawNow() {
    sendCommand({ action: 'load_cell_status' })
    sendCommand({
      action: 'serial_send_command',
      command: 'READ_LOAD_CELL',
    })
  }

  function handleMoveSpokeTensionPistons(position: 'extended' | 'retracted') {
    sendCommand({
      action: 'pneumatic_cylinder_move',
      cylinder: 'spoke_tension_left',
      position,
    })

    sendCommand({
      action: 'pneumatic_cylinder_move',
      cylinder: 'spoke_tension_right',
      position,
    })
  }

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
  const areSpokeTensionPistonsExtended =
    state.pneumatic_spoke_tension_left_extended &&
    state.pneumatic_spoke_tension_right_extended
  const hasAnySpokeTensionPistonExtended =
    state.pneumatic_spoke_tension_left_extended ||
    state.pneumatic_spoke_tension_right_extended
  const nextSpokeTensionPistonPosition = areSpokeTensionPistonsExtended
    ? 'retracted'
    : 'extended'
  const spokeTensionPistonsLabel = areSpokeTensionPistonsExtended
    ? 'Acionados'
    : hasAnySpokeTensionPistonExtended
      ? 'Parcial'
      : 'Recuados'
  const spokeTensionPistonsDetails = [
    `Esquerdo: ${state.pneumatic_spoke_tension_left_extended ? 'acionado' : 'recuado'}`,
    `Direito: ${state.pneumatic_spoke_tension_right_extended ? 'acionado' : 'recuado'}`,
  ].join(' - ')
  const lastReadingLabel = lastReadingAt
    ? lastReadingAt.toLocaleTimeString('pt-BR')
    : 'Aguardando'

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
            <small>{formatKg(currentKg)} - {lastReadingLabel}</small>
          </div>
        </div>
      </header>

      <section className="load-cell-actions">
        <div className="load-cell-actions__status">
          <span>Leitura</span>
          <strong>{state.is_load_cell_reading ? 'Ativa' : 'Parada'}</strong>
        </div>

        <div className="load-cell-actions__buttons">
          <button
            type="button"
            className="load-cell-button load-cell-button--primary"
            onClick={handleStartReading}
            disabled={state.is_load_cell_reading}
          >
            Iniciar leitura
          </button>

          <button
            type="button"
            className="load-cell-button load-cell-button--danger"
            onClick={handleStopReading}
            disabled={!state.is_load_cell_reading}
          >
            Parar leitura
          </button>

          <button
            type="button"
            className="load-cell-button"
            onClick={handleTare}
          >
            Tara
          </button>

          <button
            type="button"
            className="load-cell-button"
            onClick={handleReadRawNow}
          >
            Ler bruto agora
          </button>
        </div>
      </section>

      <section className="load-cell-pistons-panel">
        <div className="load-cell-pistons-panel__status">
          <span>Pistoes dos raios</span>
          <strong>{spokeTensionPistonsLabel}</strong>
          <small>{spokeTensionPistonsDetails}</small>
        </div>

        <div className="load-cell-pistons-panel__buttons">
          <button
            type="button"
            className={
              areSpokeTensionPistonsExtended
                ? 'load-cell-button load-cell-button--danger'
                : 'load-cell-button load-cell-button--primary'
            }
            onClick={() => {
              handleMoveSpokeTensionPistons(nextSpokeTensionPistonPosition)
            }}
          >
            {areSpokeTensionPistonsExtended
              ? 'Desacionar pistoes'
              : 'Acionar pistoes'}
          </button>
        </div>
      </section>

      <section className="load-cell-main">
        <div className="load-cell-weight-readout">
          <span>Peso atual</span>
          <strong>{formatKg(currentKg)}</strong>
          <small>
            {state.load_cell_ready
              ? `Ultima leitura: ${lastReadingLabel} - margem +/- ${safeZeroDeadbandGrams} g`
              : 'Aguardando modulo'}
          </small>
        </div>

        <LoadCellGauge
          value={currentKg}
          minValue={0}
          maxValue={LOAD_CELL_DISPLAY_MAX_KG}
          unit="kg"
          label="Peso atual"
        />
      </section>

      <section className="load-cell-raw-panel">
        <div>
          <span>RAW recebido do Arduino</span>
          <strong>{state.load_cell_raw}</strong>
          <small>
            {state.is_load_cell_reading
              ? 'Atualizando em tempo real'
              : `Ultima consulta: ${lastReadingLabel}`}
          </small>
        </div>

        <ol aria-label="Historico do valor bruto">
          {rawHistory.map((rawValue, index) => (
            <li key={`${rawValue}-${index}`}>
              <span>#{rawHistory.length - index}</span>
              <strong>{rawValue}</strong>
            </li>
          ))}
        </ol>
      </section>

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
