import { useEffect, useReducer } from 'react'

import { useMachineContext } from '../../context/useMachineContext'
import { LoadCellGauge } from '../LoadCellGauge/LoadCellGauge'

import './LoadCellRealtimePanel.css'

const DEFAULT_DISPLAY_ZERO_DEADBAND_GRAMS = 200
const DEFAULT_DISPLAY_MAX_KG = 2

function formatKg(value: number) {
  return `${value.toFixed(2)} kg`
}

type LoadCellRealtimePanelProps = {
  maxKg?: number
  showControls?: boolean
  showGauge?: boolean
  showRawHistory?: boolean
}

type LoadCellPanelState = {
  lastReadingSignature: string
  lastReadingAt: Date | null
  lastRaw: number
  rawHistory: number[]
}

type LoadCellPanelAction =
  | { type: 'reading_changed'; signature: string }
  | { type: 'raw_changed'; raw: number }

function loadCellPanelReducer(
  currentState: LoadCellPanelState,
  action: LoadCellPanelAction,
): LoadCellPanelState {
  switch (action.type) {
    case 'reading_changed':
      if (action.signature === currentState.lastReadingSignature) {
        return currentState
      }

      return {
        ...currentState,
        lastReadingSignature: action.signature,
        lastReadingAt: new Date(),
      }

    case 'raw_changed':
      if (action.raw === currentState.lastRaw) {
        return currentState
      }

      return {
        ...currentState,
        lastRaw: action.raw,
        rawHistory: [
          action.raw,
          ...currentState.rawHistory,
        ].slice(0, 12),
      }
  }
}

export function LoadCellRealtimePanel({
  maxKg = DEFAULT_DISPLAY_MAX_KG,
  showControls = true,
  showGauge = true,
  showRawHistory = true,
}: LoadCellRealtimePanelProps) {
  const { state, sendCommand } = useMachineContext()
  const [panelState, dispatchPanelState] = useReducer(
    loadCellPanelReducer,
    {
      lastReadingSignature: '',
      lastReadingAt: null,
      lastRaw: state.load_cell_raw,
      rawHistory: [state.load_cell_raw],
    },
  )
  const readingSignature = [
    state.is_load_cell_reading,
    state.load_cell_kg,
    state.load_cell_raw,
    state.load_cell_ready,
  ].join('|')

  useEffect(() => {
    dispatchPanelState({
      type: 'reading_changed',
      signature: readingSignature,
    })
  }, [readingSignature])

  useEffect(() => {
    sendCommand({ action: 'load_cell_status' })
  }, [sendCommand])

  useEffect(() => {
    dispatchPanelState({
      type: 'raw_changed',
      raw: state.load_cell_raw,
    })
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

  const zeroDeadbandGrams = Number.isFinite(
    state.load_cell_zero_deadband_grams,
  )
    ? Math.max(0, state.load_cell_zero_deadband_grams)
    : DEFAULT_DISPLAY_ZERO_DEADBAND_GRAMS
  const zeroDeadbandKg = zeroDeadbandGrams / 1000
  const absoluteKg = Math.abs(state.load_cell_kg)
  const displayKg = absoluteKg < zeroDeadbandKg ? 0 : absoluteKg
  const currentKg = Math.max(0, Math.min(maxKg, displayKg))
  const rawHistory = panelState.rawHistory
  const lastReadingAt = panelState.lastReadingAt
  const lastReadingLabel = lastReadingAt
    ? lastReadingAt.toLocaleTimeString('pt-BR')
    : 'Aguardando'

  return (
    <section className="load-cell-realtime-panel">
      {showControls && (
        <div className="load-cell-realtime-panel__actions">
          <div className="load-cell-realtime-panel__status">
            <span>Leitura</span>
            <strong>
              {state.is_load_cell_reading ? 'Ativa' : 'Parada'}
            </strong>
          </div>

          <div className="load-cell-realtime-panel__buttons">
            <button
              type="button"
              className="load-cell-realtime-panel__button load-cell-realtime-panel__button--primary"
              onClick={handleStartReading}
              disabled={state.is_load_cell_reading}
            >
              Iniciar leitura
            </button>

            <button
              type="button"
              className="load-cell-realtime-panel__button load-cell-realtime-panel__button--danger"
              onClick={handleStopReading}
              disabled={!state.is_load_cell_reading}
            >
              Parar leitura
            </button>

            <button
              type="button"
              className="load-cell-realtime-panel__button"
              onClick={handleTare}
            >
              Tara
            </button>

            <button
              type="button"
              className="load-cell-realtime-panel__button"
              onClick={handleReadRawNow}
            >
              Ler bruto agora
            </button>
          </div>
        </div>
      )}

      <div
        className={
          showGauge
            ? 'load-cell-realtime-panel__main'
            : 'load-cell-realtime-panel__main load-cell-realtime-panel__main--readout-only'
        }
      >
        <div className="load-cell-realtime-panel__readout">
          <span>Peso atual</span>
          <strong>{formatKg(currentKg)}</strong>
          <small>
            {state.load_cell_ready
              ? `Ultima leitura: ${lastReadingLabel} - margem +/- ${zeroDeadbandGrams} g`
              : 'Aguardando modulo'}
          </small>
        </div>

        {showGauge && (
          <LoadCellGauge
            value={currentKg}
            minValue={0}
            maxValue={maxKg}
            unit="kg"
            label="Peso atual"
          />
        )}
      </div>

      <div
        className={
          showRawHistory
            ? 'load-cell-realtime-panel__raw'
            : 'load-cell-realtime-panel__raw load-cell-realtime-panel__raw--current-only'
        }
      >
        <div>
          <span>RAW recebido do Arduino</span>
          <strong>{state.load_cell_raw}</strong>
          <small>
            {state.is_load_cell_reading
              ? 'Atualizando em tempo real'
              : `Ultima consulta: ${lastReadingLabel}`}
          </small>
        </div>

        {showRawHistory && (
          <ol aria-label="Historico do valor bruto">
            {rawHistory.map((rawValue, index) => (
              <li key={`${rawValue}-${index}`}>
                <span>#{rawHistory.length - index}</span>
                <strong>{rawValue}</strong>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
