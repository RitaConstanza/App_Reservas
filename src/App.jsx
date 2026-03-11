import { useState } from 'react'
import { generateWeeklyBlocks, DAYS_OF_WEEK } from './utils/timeBlocks'
import React from 'react'
import './App.css'

function App() {
  // Initialize with weekly structure
  const [weeklyData, setWeeklyData] = useState(() => generateWeeklyBlocks())
  const { timeLabels, weeklyBlocks } = weeklyData

  const [currentRole, setCurrentRole] = useState('user1')
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedBlockData, setSelectedBlockData] = useState(null)
  const [reserverNameInput, setReserverNameInput] = useState('')
  
  const [movingBlockData, setMovingBlockData] = useState(null)

  const handleBlockClick = (day, block) => {
    if (block.isWeekend) return // Weekends are disabled

    if (movingBlockData) {
      if (block.isAvailable) {
        // Move reservation across the weekly structure
        const newBlocks = { ...weeklyBlocks }
        
        // Find and free old block
        newBlocks[movingBlockData.day] = newBlocks[movingBlockData.day].map(b => 
          b.id === movingBlockData.block.id 
            ? { ...b, isAvailable: true, reserverName: null, reserverId: null } 
            : b
        )
        
        // Reserve new block
        newBlocks[day] = newBlocks[day].map(b =>
          b.id === block.id
            ? { 
                ...b, 
                isAvailable: false, 
                reserverName: movingBlockData.block.reserverName, 
                reserverId: movingBlockData.block.reserverId 
              }
            : b
        )

        setWeeklyData({ ...weeklyData, weeklyBlocks: newBlocks })
        setMovingBlockData(null)
      }
      return
    }

    if (block.isAvailable) {
      setSelectedBlockData({ day, block })
      setReserverNameInput('')
      setModalOpen(true)
    }
  }

  const handleReserve = (e) => {
    e.preventDefault()
    if (!reserverNameInput.trim()) return

    const { day, block } = selectedBlockData
    const newBlocks = { ...weeklyBlocks }
    
    newBlocks[day] = newBlocks[day].map(b =>
      b.id === block.id
        ? {
            ...b,
            isAvailable: false,
            reserverName: reserverNameInput.trim(),
            reserverId: currentRole
          }
        : b
    )

    setWeeklyData({ ...weeklyData, weeklyBlocks: newBlocks })
    setModalOpen(false)
  }

  const handleCancelReservation = (e, day, blockId) => {
    e.stopPropagation()
    const newBlocks = { ...weeklyBlocks }
    newBlocks[day] = newBlocks[day].map(b =>
      b.id === blockId
        ? { ...b, isAvailable: true, reserverName: null, reserverId: null }
        : b
    )
    setWeeklyData({ ...weeklyData, weeklyBlocks: newBlocks })
  }

  const handleInitiateMove = (e, day, block) => {
    e.stopPropagation()
    setMovingBlockData({ day, block })
  }

  const handleCancelMove = () => {
    setMovingBlockData(null)
  }

  return (
    <>
      <header className="app-header">
        <div className="title-section">
          <h1>Reserva de Sala</h1>
          <p>Vista Semanal | Horario 08:10 a 16:45</p>
          {movingBlockData && (
            <div style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ color: 'var(--secondary)', fontWeight: 600 }}>
                Modo mover activo: Selecciona el nuevo bloque en cualquier día
              </span>
              <button 
                className="btn-action btn-secondary" 
                style={{ padding: '4px 8px', border: '1px solid currentColor' }} 
                onClick={handleCancelMove}
              >
                Cancelar Mover
              </button>
            </div>
          )}
        </div>
        
        <div className="role-selector">
          <label htmlFor="role-select">Rol actual:</label>
          <select 
            id="role-select" 
            value={currentRole} 
            onChange={(e) => {
              setCurrentRole(e.target.value)
              handleCancelMove()
            }}
          >
            <option value="user1">Usuario 1</option>
            <option value="user2">Usuario 2</option>
            <option value="owner">Owner (Admin)</option>
          </select>
        </div>
      </header>

      <main className="calendar-weekly-grid glass-panel">
        {/* Header Row */}
        <div className="calendar-header-cell" style={{ borderRight: '1px solid var(--border-color)' }}>
          Hora
        </div>
        {DAYS_OF_WEEK.map(day => {
          const isWeekend = day === 'Sábado' || day === 'Domingo';
          return (
            <div key={day} className={`calendar-header-cell ${isWeekend ? 'weekend-header' : ''}`}>
              {day}
            </div>
          )
        })}

        {/* Time Rows */}
        {timeLabels.map((timeLabel, rowIndex) => (
          <React.Fragment key={timeLabel}>
            <div className="calendar-time-col">
              {timeLabel}
            </div>
            
            {DAYS_OF_WEEK.map(day => {
              const block = weeklyBlocks[day][rowIndex];
              const isWeekend = block.isWeekend;
              const isMovingThis = movingBlockData?.block.id === block.id;
              const userCanEdit = currentRole === 'owner' || currentRole === block.reserverId;

              let cellClass = 'calendar-cell ';
              if (isWeekend) cellClass += 'weekend ';
              else if (block.isAvailable) cellClass += 'available ';
              else cellClass += 'reserved ';
              if (isMovingThis) cellClass += 'moving-pulse ';

              return (
                <div 
                  key={block.id}
                  className={cellClass}
                  onClick={() => handleBlockClick(day, block)}
                >
                  <div className="cell-status">
                    {block.isAvailable && !isWeekend && 'Libre'}
                    {!block.isAvailable && !isWeekend && 'R'}
                  </div>
                  
                  {!block.isAvailable && !isWeekend && block.reserverName && (
                    <div className="reserver-name">{block.reserverName}</div>
                  )}

                  {!block.isAvailable && !isWeekend && userCanEdit && !movingBlockData && (
                    <div className="cell-actions">
                      <button 
                        className="btn-icon move" 
                        onClick={(e) => handleInitiateMove(e, day, block)}
                        title="Mover"
                      >
                        M
                      </button>
                      <button 
                        className="btn-icon danger" 
                        onClick={(e) => handleCancelReservation(e, day, block.id)}
                        title="Eliminar"
                      >
                        X
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </React.Fragment>
        ))}
      </main>

      {/* Reservation Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal-content glass-panel" onClick={e => e.stopPropagation()}>
            <h2 className="modal-title">Reservar Bloque</h2>
            <p className="modal-subtitle">
              {selectedBlockData?.day} | {selectedBlockData?.block.timeLabel}
            </p>
            
            <form onSubmit={handleReserve}>
              <div className="input-group">
                <label htmlFor="reserver-name">Tu Nombre</label>
                <input
                  id="reserver-name"
                  type="text"
                  className="input-field"
                  placeholder="Ej: Juan Pérez"
                  value={reserverNameInput}
                  onChange={(e) => setReserverNameInput(e.target.value)}
                  autoFocus
                />
              </div>
              
              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn-secondary"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-action btn-submit btn-primary">
                  Confirmar Reserva
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default App
