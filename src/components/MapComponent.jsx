import { useEffect, useRef } from 'react'
import L from 'leaflet'

export default function MapComponent({
  geojsonData,
  rulers,
  selectedRuler,
  onCityClick,
  onRemoveCity
}) {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const layersRef = useRef({})
  const rulerLabelsRef = useRef({})

  // Harita başlatma
  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current).setView([39, 35], 6)

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(map)

    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  // GeoJSON verilerini haritaya ekle
  useEffect(() => {
    if (!mapInstanceRef.current || !geojsonData) return

    const map = mapInstanceRef.current

    // Önceki katmanları temizle
    Object.values(layersRef.current).forEach(layer => {
      map.removeLayer(layer)
    })
    Object.values(rulerLabelsRef.current).forEach(label => {
      map.removeLayer(label)
    })
    layersRef.current = {}
    rulerLabelsRef.current = {}

    // Her şehir için GeoJSON katmanı ekle
    geojsonData.features.forEach((feature) => {
      const cityName = feature.properties.name

      // Şehrin sahibi hükümdarı bul
      const ownerRuler = rulers.find(r => r.cities.includes(cityName))
      const fillColor = ownerRuler ? ownerRuler.color : '#e0e0e0'

      const geoJsonLayer = L.geoJSON(feature, {
        style: {
          fillColor: fillColor,
          weight: 1,
          opacity: 1,
          color: '#666',
          dashArray: '0',
          fillOpacity: 0.7
        },
        onEachFeature: (feature, layer) => {
          layer.on('click', () => {
            if (selectedRuler) {
              if (ownerRuler && ownerRuler.id === selectedRuler) {
                onRemoveCity(cityName)
              } else {
                onCityClick(cityName)
              }
            }
          })

          layer.on('mouseover', () => {
            layer.setStyle({
              fillOpacity: 0.9,
              weight: 1.5
            })
          })

          layer.on('mouseout', () => {
            layer.setStyle({
              fillOpacity: 0.7,
              weight: 1
            })
          })
        }
      }).addTo(map)

      layersRef.current[cityName] = geoJsonLayer
    })

    // Hükümdarların topraklarının ortasına adlarını yazma
    const addRulerLabels = () => {
      rulers.forEach((ruler) => {
        if (ruler.cities.length === 0) return

        try {
          // Hükümdarın tüm şehirlerinin bounds'unu hesapla
          const allBounds = []
          ruler.cities.forEach((cityName) => {
            if (layersRef.current[cityName]) {
              const bounds = layersRef.current[cityName].getBounds()
              if (bounds && bounds.isValid()) {
                allBounds.push(bounds)
              }
            }
          })

          if (allBounds.length === 0) return

          // Tüm bounds'ları birleştir
          let combinedBounds = allBounds[0]
          for (let i = 1; i < allBounds.length; i++) {
            combinedBounds = combinedBounds.extend(allBounds[i])
          }

          const center = combinedBounds.getCenter()

          // Bounds'un boyutunu hesapla
          const northEast = combinedBounds.getNorthEast()
          const southWest = combinedBounds.getSouthWest()
          const latDiff = northEast.lat - southWest.lat
          const lngDiff = northEast.lng - southWest.lng
          const maxDiff = Math.max(latDiff, lngDiff)

          // Boyuta göre yazı boyutunu hesapla
          const fontSize = Math.min(50, Math.max(18, maxDiff * 50))

          // Eski etiketi kaldır
          if (rulerLabelsRef.current[ruler.id]) {
            map.removeLayer(rulerLabelsRef.current[ruler.id])
          }

          // HTML string oluştur
          const htmlString = `<div style="color: white; font-weight: bold; font-size: ${fontSize}px; text-shadow: 2px 2px 4px rgba(0,0,0,0.8); text-align: center; pointer-events: none; white-space: nowrap; font-family: Arial, sans-serif; line-height: 1.2;">${ruler.name}</div>`

          const rulerLabel = L.marker(center, {
            icon: L.divIcon({
              className: 'ruler-label-marker',
              html: htmlString,
              iconSize: [fontSize * 8, fontSize + 12],
              iconAnchor: [fontSize * 4, (fontSize + 12) / 2],
              popupAnchor: [0, 0]
            })
          }).addTo(map)

          rulerLabelsRef.current[ruler.id] = rulerLabel
          console.log('Hükümdar etiketi eklendi:', ruler.name, 'Konum:', center)
        } catch (e) {
          console.error('Hükümdar etiketi hatası:', ruler.name, e)
        }
      })
    }

    addRulerLabels()
  }, [geojsonData, rulers, selectedRuler, onCityClick, onRemoveCity])

  return (
    <div className="map-container">
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </div>
  )
}

