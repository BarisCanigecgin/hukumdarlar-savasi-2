import { useState } from 'react'

export default function Sidebar({
  rulers,
  selectedRuler,
  onSelectRuler,
  onAddRuler,
  onDeleteRuler,
  showForm,
  onShowForm
}) {
  const [formData, setFormData] = useState({ name: '', color: '#FF6B6B' })

  const handleSubmit = (e) => {
    e.preventDefault()
    if (formData.name.trim()) {
      onAddRuler(formData.name, formData.color)
      setFormData({ name: '', color: '#FF6B6B' })
    }
  }

  const handleCancel = () => {
    setFormData({ name: '', color: '#FF6B6B' })
    onShowForm(false)
  }

  const selectedRulerData = rulers.find(r => r.id === selectedRuler)

  return (
    <div className="sidebar">
      <h1>🏰 Hükümdar Oyunu</h1>

      {!showForm ? (
        <button className="add-ruler-btn" onClick={() => onShowForm(true)}>
          + Hükümdar Ekle
        </button>
      ) : (
        <form className="ruler-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Hükümdar Adı</label>
            <input
              id="name"
              type="text"
              placeholder="Hükümdar adını girin..."
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="color">Renk Seçin</label>
            <input
              id="color"
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
            />
          </div>

          <div className="form-buttons">
            <button type="submit" className="save-btn">
              Kaydet
            </button>
            <button type="button" className="cancel-btn" onClick={handleCancel}>
              İptal
            </button>
          </div>
        </form>
      )}

      <div className="rulers-list">
        {rulers.map((ruler) => (
          <div
            key={ruler.id}
            className={`ruler-card ${selectedRuler === ruler.id ? 'active' : ''}`}
            onClick={() => onSelectRuler(ruler.id)}
          >
            <div className="ruler-card-header">
              <div
                className="ruler-color-indicator"
                style={{ backgroundColor: ruler.color }}
              />
              <span className="ruler-card-name">{ruler.name}</span>
              <button
                className="ruler-card-delete"
                onClick={(e) => {
                  e.stopPropagation()
                  onDeleteRuler(ruler.id)
                }}
              >
                Sil
              </button>
            </div>
            <div className="ruler-card-cities">
              {ruler.cities.length > 0
                ? `${ruler.cities.length} şehir`
                : 'Şehir seçilmedi'}
            </div>
          </div>
        ))}
      </div>


    </div>
  )
}

