import { memo, useMemo } from 'react'

import './MenuScreen.css'

type MenuScreenProps = {
  onSelectLogs: () => void
  onSelectSerial: () => void
  onSelectMotors: () => void
  onSelectAlignment: () => void
  onSelectWheelMap: () => void
  onSelectLoadCell: () => void
  onSelectSpokeTension: () => void
  onSelectCylinders: () => void
}

type MenuCard = {
  title: string
  description: string
  badge: string
  icon: string
  onClick: () => void
  featured?: boolean
}

function MenuScreenComponent({
  onSelectLogs,
  onSelectSerial,
  onSelectMotors,
  onSelectAlignment,
  onSelectWheelMap,
  onSelectLoadCell,
  onSelectSpokeTension,
  onSelectCylinders,
}: MenuScreenProps) {
  const menuCards = useMemo<MenuCard[]>(
    () => [
      {
        title: 'Motores',
        description: 'Controle da roda, velocidade, sentido e posicao por raio.',
        badge: 'Controle principal',
        icon: 'M',
        onClick: onSelectMotors,
        featured: true,
      },
      {
        title: 'Alinhamento lateral',
        description: 'Acompanhe o sensor lateral e o historico de oscilacao.',
        badge: 'Sensor',
        icon: 'L',
        onClick: onSelectAlignment,
        featured: true,
      },
      {
        title: 'Célula de carga',
        description: 'Leia peso em kilos e calibre o fator gravado no banco.',
        badge: 'Balança',
        icon: 'B',
        onClick: onSelectLoadCell,
        featured: true,
      },
      {
        title: 'Tensao dos raios',
        description: 'Meca a tensao dos raios pela entrada analogica JY-S60.',
        badge: 'JY-S60',
        icon: 'T',
        onClick: onSelectSpokeTension,
        featured: true,
      },
      {
        title: 'Cilindros pneumaticos',
        description: 'Teste avanco e recuo dos cilindros da maquina.',
        badge: 'Pneumatica',
        icon: 'P',
        onClick: onSelectCylinders,
        featured: true,
      },
      {
        title: 'Mapa da roda',
        description: 'Cruze raio, angulo e leitura lateral em uma visao circular.',
        badge: 'Diagnostico',
        icon: 'O',
        onClick: onSelectWheelMap,
        featured: true,
      },
      {
        title: 'Portas COM',
        description: 'Conecte o Arduino, monitore a serial e envie configuracoes.',
        badge: 'Comunicacao',
        icon: 'C',
        onClick: onSelectSerial,
      },
      {
        title: 'Logs',
        description: 'Consulte mensagens enviadas, recebidas e eventos do sistema.',
        badge: 'Diagnostico',
        icon: 'D',
        onClick: onSelectLogs,
      },
    ],
    [
      onSelectLogs,
      onSelectSerial,
      onSelectMotors,
      onSelectAlignment,
      onSelectWheelMap,
      onSelectLoadCell,
      onSelectSpokeTension,
      onSelectCylinders,
    ],
  )

  return (
    <div className="menu-screen">
      <header className="menu-screen-header">
        <div>
          <span className="menu-screen-kicker">Painel da maquina</span>

          <h2 className="menu-screen-title">Menu principal</h2>

          <p className="menu-screen-description">
            Escolha uma area para controlar, monitorar ou configurar a maquina
            alinhadora de rodas.
          </p>
        </div>
      </header>

      <section className="menu-screen-grid">
        {menuCards.map((card) => (
          <button
            key={card.title}
            type="button"
            className={`menu-card ${card.featured ? 'featured' : ''}`}
            onClick={card.onClick}
          >
            <div className="menu-card-top">
              <span className="menu-card-icon">{card.icon}</span>
              <span className="menu-card-badge">{card.badge}</span>
            </div>

            <div className="menu-card-body">
              <h3>{card.title}</h3>
              <p>{card.description}</p>
            </div>

            <span className="menu-card-action">Abrir</span>
          </button>
        ))}
      </section>
    </div>
  )
}

export const MenuScreen = memo(MenuScreenComponent)
