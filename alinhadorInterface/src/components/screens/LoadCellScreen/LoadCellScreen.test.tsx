import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { MachineContext } from '../../../context/machineContextCore'
import { initialMachineState } from '../../../context/machineReducer'
import { LoadCellScreen } from './LoadCellScreen'

function renderLoadCellScreen() {
  const sendCommand = vi.fn(() => true)

  render(
    <MachineContext.Provider
      value={{
        state: {
          ...initialMachineState,
          load_cell_kg: 12.34,
          load_cell_raw: 512,
          is_load_cell_reading: false,
          load_cell_calibration_factor: 1,
          load_cell_zero_deadband_grams: 200,
        },
        dispatch: vi.fn(),
        send: vi.fn(() => true),
        sendCommand,
      }}
    >
      <LoadCellScreen />
    </MachineContext.Provider>,
  )

  return { sendCommand }
}

describe('LoadCellScreen', () => {
  it('nao consulta o bruto automaticamente quando a leitura esta parada', () => {
    const { sendCommand } = renderLoadCellScreen()

    expect(sendCommand).toHaveBeenCalledWith({
      action: 'load_cell_status',
    })
    expect(sendCommand).not.toHaveBeenCalledWith({
      action: 'serial_send_command',
      command: 'READ_LOAD_CELL',
    })
  })

  it('envia comandos de leitura, tara e calibracao', () => {
    const { sendCommand } = renderLoadCellScreen()

    fireEvent.click(screen.getByRole('button', { name: 'Iniciar leitura' }))
    fireEvent.click(screen.getByRole('button', { name: 'Ler bruto agora' }))
    fireEvent.click(screen.getByRole('button', { name: 'Tara' }))
    fireEvent.change(screen.getByLabelText('Novo fator'), {
      target: { value: '123.45' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Salvar no banco' }))

    expect(sendCommand).toHaveBeenCalledWith({
      action: 'load_cell_start_reading',
    })
    expect(sendCommand).toHaveBeenCalledWith({
      action: 'serial_send_command',
      command: 'READ_LOAD_CELL',
    })
    expect(sendCommand).toHaveBeenCalledWith({
      action: 'load_cell_tare',
    })
    expect(sendCommand).toHaveBeenCalledWith({
      action: 'load_cell_set_calibration',
      factor: 123.45,
      zero_deadband_grams: 200,
    })
  })
})
