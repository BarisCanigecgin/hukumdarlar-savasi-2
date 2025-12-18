import { useState, useEffect } from 'react'
import './App.css'
import MapComponent from './components/MapComponent'
import Sidebar from './components/Sidebar'

function App() {
  const [rulers, setRulers] = useState([])
  const [selectedRuler, setSelectedRuler] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [geojsonData, setGeojsonData] = useState(null)

  // localStorage'dan verileri yükle
  useEffect(() => {
    const savedRulers = localStorage.getItem('rulers')
    if (savedRulers) {
      const parsedRulers = JSON.parse(savedRulers)
      setRulers(parsedRulers)
    }
  }, [])

  // rulers değiştiğinde localStorage'a kaydet
  useEffect(() => {
    localStorage.setItem('rulers', JSON.stringify(rulers))
  }, [rulers])

  // GeoJSON verilerini yükle
  useEffect(() => {
    fetch('/tr-cities.json')
      .then(res => res.json())
      .then(data => setGeojsonData(data))
      .catch(err => console.error('GeoJSON yükleme hatası:', err))
  }, [])

  const addRuler = (name, color) => {
    const newRuler = {
      id: Date.now(),
      name,
      color,
      cities: []
    }
    setRulers([...rulers, newRuler])
    setShowForm(false)
    setSelectedRuler(newRuler.id)
  }

  const deleteRuler = (id) => {
    setRulers(rulers.filter(r => r.id !== id))
    if (selectedRuler === id) {
      setSelectedRuler(null)
    }
  }

  const addCityToRuler = (cityName) => {
    if (!selectedRuler) return

    setRulers(rulers.map(ruler => {
      if (ruler.id === selectedRuler) {
        if (!ruler.cities.includes(cityName)) {
          return { ...ruler, cities: [...ruler.cities, cityName] }
        }
      }
      return ruler
    }))
  }

  const removeCityFromRuler = (cityName) => {
    if (!selectedRuler) return

    setRulers(rulers.map(ruler => {
      if (ruler.id === selectedRuler) {
        return { ...ruler, cities: ruler.cities.filter(c => c !== cityName) }
      }
      return ruler
    }))
  }

  return (
    <div className="app-container">
      <Sidebar
        rulers={rulers}
        selectedRuler={selectedRuler}
        onSelectRuler={setSelectedRuler}
        onAddRuler={addRuler}
        onDeleteRuler={deleteRuler}
        showForm={showForm}
        onShowForm={setShowForm}
      />
      {geojsonData && (
        <MapComponent
          geojsonData={geojsonData}
          rulers={rulers}
          selectedRuler={selectedRuler}
          onCityClick={addCityToRuler}
          onRemoveCity={removeCityFromRuler}
        />
      )}
    </div>
  )
}

export default App
