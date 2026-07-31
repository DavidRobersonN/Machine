import { useMachineContext } from '../../context/useMachineContext'

import './SpokeTensionCylinderControl.css'

type SpokeTensionCylinderControlProps = {
  title?: string
  actionLabel?: string
  activeLabel?: string
  inactiveLabel?: string
}

export function SpokeTensionCylinderControl({
  title = 'Cilindro de tensao',
  actionLabel = 'Acionar cilindro',
  activeLabel = 'Cilindro acionado',
  inactiveLabel = 'Cilindro recolhido',
}: SpokeTensionCylinderControlProps) {
  const { state, sendCommand } = useMachineContext()
  const areExtended =
    state.pneumatic_spoke_tension_left_extended &&
    state.pneumatic_spoke_tension_right_extended
  const hasPartialExtension =
    state.pneumatic_spoke_tension_left_extended !==
    state.pneumatic_spoke_tension_right_extended
  const nextPosition = areExtended ? 'retracted' : 'extended'
  const statusLabel = areExtended
    ? activeLabel
    : hasPartialExtension
      ? 'Parcial'
      : inactiveLabel

  function handleToggleCylinder() {
    sendCommand({
      action: 'pneumatic_cylinder_move',
      cylinder: 'spoke_tension_left',
      position: nextPosition,
    })

    sendCommand({
      action: 'pneumatic_cylinder_move',
      cylinder: 'spoke_tension_right',
      position: nextPosition,
    })
  }

  return (
    <section className="spoke-tension-cylinder-control">
      <header className="spoke-tension-cylinder-control__header">
        <div>
          <h2>{title}</h2>
          <p>Acionamento dos pistoes que aplicam a carga no raio.</p>
        </div>

        <span
          className={
            areExtended
              ? 'spoke-tension-cylinder-control__pill spoke-tension-cylinder-control__pill--active'
              : 'spoke-tension-cylinder-control__pill'
          }
        >
          {statusLabel}
        </span>
      </header>

      <button
        type="button"
        className={
          areExtended
            ? 'spoke-tension-cylinder-control__toggle spoke-tension-cylinder-control__toggle--active'
            : 'spoke-tension-cylinder-control__toggle'
        }
        onClick={handleToggleCylinder}
      >
        <span className="spoke-tension-cylinder-control__switch" />
        <strong>{areExtended ? `Desacionar ${actionLabel.replace('Acionar ', '')}` : actionLabel}</strong>
      </button>

      <div className="spoke-tension-cylinder-control__details">
        <span>
          Esquerdo:{' '}
          <strong>
            {state.pneumatic_spoke_tension_left_extended
              ? 'acionado'
              : 'recolhido'}
          </strong>
        </span>
        <span>
          Direito:{' '}
          <strong>
            {state.pneumatic_spoke_tension_right_extended
              ? 'acionado'
              : 'recolhido'}
          </strong>
        </span>
      </div>
    </section>
  )
}
