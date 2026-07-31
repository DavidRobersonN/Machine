import { WheelPositionControl } from '../../controls/WheelPositionControl/WheelPositionControl'
import { LoadCellRealtimePanel } from '../../LoadCellRealtimePanel/LoadCellRealtimePanel'
import { MotorRodaControl } from '../../PainelComponents/Motors/MotorRodaControl'
import { SpokeTensionCylinderControl } from '../../SpokeTensionCylinderControl/SpokeTensionCylinderControl'

import './SpokeTensionScreen.css'

export function SpokeTensionScreen() {
  return (
    <div className="screen-page spoke-tension-screen">
      <header className="spoke-tension-screen__header">
        <div>
          <span className="spoke-tension-screen__kicker">JY-S60</span>
          <h2 className="screen-page-title">Tensao dos raios</h2>
          <p>Controle da roda, leitura da carga e acionamento do cilindro.</p>
        </div>
      </header>

      <div className="spoke-tension-screen__layout">
        <div className="spoke-tension-screen__wheel-column">
          <div className="spoke-tension-screen__wheel-panel">
            <WheelPositionControl />
          </div>

          <div className="spoke-tension-screen__motor-panel">
            <MotorRodaControl />
          </div>
        </div>

        <aside className="spoke-tension-screen__load-column">
          <LoadCellRealtimePanel showGauge={false} showRawHistory={false} />

          <SpokeTensionCylinderControl />
        </aside>
      </div>
    </div>
  )
}
