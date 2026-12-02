import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { API_BASE_URL } from '../config';

/* ─────────────────────────────────────────────
   RADAR ICON: SVG-based, distinct for Ground vs Airborne
   ───────────────────────────────────────────── */
const createRadarIcon = (threat, platform) => {
  const color = threat === 'HIGH' ? '#ff3300' : threat === 'MEDIUM' ? '#ffaa00' : '#00ff66';
  const isAir = ['airborne','jf-17','j-10','j-20','saab'].some(k => (platform||'').toLowerCase().includes(k));

  const svg = isAir
    ? `<svg viewBox="0 0 32 32" width="30" height="30"><polygon points="16,3 29,29 3,29" fill="${color}" fill-opacity="0.15" stroke="${color}" stroke-width="1.5"/><circle cx="16" cy="20" r="3" fill="${color}"/></svg>`
    : `<svg viewBox="0 0 32 32" width="30" height="30"><circle cx="16" cy="16" r="13" fill="none" stroke="${color}" stroke-width="1" opacity="0.35"/><circle cx="16" cy="16" r="5" fill="${color}" opacity="0.85"/><line x1="16" y1="16" x2="16" y2="3" stroke="${color}" stroke-width="1.5" opacity="0.6"/><path d="M9,8 Q16,2 23,8" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.5"/></svg>`;

  return L.divIcon({
    className: '',
    html: `<div style="position:relative;width:30px;height:30px;"><div style="position:absolute;inset:-6px;border-radius:50%;background:${color};opacity:0.12;animation:rPulse 2.5s infinite"></div>${svg}</div>`,
    iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -15]
  });
};

/* Coverage circle color by radar category */
const coverageColor = (type) => {
  const t = (type||'').toLowerCase();
  if (t.includes('early warning') || t.includes('anti-stealth')) return '#ff3300';
  if (t.includes('aew') || t.includes('airborne')) return '#ff00ff';
  if (t.includes('fighter') || t.includes('aesa')) return '#00ccff';
  return '#00ff66';
};

/* Simplified Pakistan border for outline */
const pakBorder = [
  [37.0,71.0],[36.5,71.5],[36.0,72.0],[35.5,72.5],[35.0,73.0],[34.5,74.0],[34.0,74.5],
  [33.5,74.8],[33.0,74.5],[32.5,74.0],[32.0,73.5],[31.5,73.0],[31.0,72.5],[30.5,72.0],
  [30.0,71.5],[29.5,71.0],[29.0,70.5],[28.5,70.0],[28.0,69.5],[27.5,69.0],[27.0,68.5],
  [26.5,68.0],[26.0,67.5],[25.5,67.0],[25.0,66.5],[24.5,66.0],[24.0,65.5],[23.5,65.0],
  [24.0,64.5],[24.5,64.0],[25.0,63.0],[25.5,62.0],[26.0,61.5],[26.5,61.5],[27.0,62.0],
  [27.5,62.5],[28.0,63.0],[28.5,63.5],[29.0,64.0],[29.5,64.5],[30.0,65.0],[30.5,65.5],
  [31.0,66.0],[31.5,66.5],[32.0,67.0],[32.5,67.5],[33.0,68.0],[33.5,68.5],[34.0,69.0],
  [34.5,69.5],[35.0,70.0],[35.5,70.5],[36.0,70.5],[36.5,71.0],[37.0,71.0]
];

/* Gap analysis helper */
const computeGaps = (radars, parseR) => {
  const gaps = [];
  for (let lat = 23.5; lat <= 37.0; lat += 0.8) {
    for (let lng = 61.0; lng <= 75.0; lng += 0.8) {
      let covered = false;
      for (const r of radars) {
        if (!r.latitude) continue;
        const rng = parseR(r.detectionRangeKm);
        if (rng === 0) continue;
        const dLat = (lat - r.latitude) * 111;
        const dLng = (lng - r.longitude) * 111 * Math.cos(lat * Math.PI / 180);
        if (Math.sqrt(dLat*dLat + dLng*dLng) <= rng) { covered = true; break; }
      }
      if (!covered) gaps.push([lat, lng]);
    }
  }
  return gaps;
};

/* ═══════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════ */
const RadarMapView = () => {
  const [radars, setRadars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCoverage, setShowCoverage] = useState(true);
  const [showGaps, setShowGaps] = useState(false);
  const [selectedRadar, setSelectedRadar] = useState(null);
  const [filterPlatform, setFilterPlatform] = useState('ALL');

  const role = localStorage.getItem('role');
  const returnPath = role === 'ADMIN' ? '/admin' : '/dashboard';

  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_BASE_URL}/api/radars`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRadars(res.data.filter(r => r.latitude && r.longitude));
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    })();
  }, []);

  const parseRange = (s) => {
    if (!s || s === 'Classified') return 0;
    const p = s.replace(/[^0-9.-]/g,'').split('-');
    return parseFloat(p[p.length-1]) || 0;
  };

  const filtered = useMemo(() => {
    if (filterPlatform === 'ALL') return radars;
    if (filterPlatform === 'GROUND') return radars.filter(r => (r.platform||'').toLowerCase().includes('ground'));
    return radars.filter(r => !(r.platform||'').toLowerCase().includes('ground'));
  }, [radars, filterPlatform]);

  const gapPoints = useMemo(() => {
    if (!showGaps) return [];
    return computeGaps(radars.filter(r => (r.country||'').toLowerCase().includes('pakistan')), parseRange);
  }, [radars, showGaps]);

  const pakCount = radars.filter(r => (r.country||'').toLowerCase().includes('pakistan')).length;
  const chinaCount = radars.filter(r => (r.country||'').toLowerCase() === 'china').length;

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)', fontFamily: 'var(--font-mono)' }}>

      {/* ── GLOBAL STYLES ── */}
      <style>{`
        @keyframes rPulse { 0%{transform:scale(1);opacity:.2} 50%{transform:scale(2.5);opacity:0} 100%{transform:scale(1);opacity:0} }
        .leaflet-container{background:#080c08!important}
        .leaflet-popup-content-wrapper{background:rgba(8,12,8,.96)!important;border:1px solid #00ff66!important;border-radius:2px!important;color:#00ff66!important;font-family:'Share Tech Mono',monospace!important;box-shadow:0 0 25px rgba(0,255,102,.15)!important}
        .leaflet-popup-tip{background:rgba(8,12,8,.96)!important;border:1px solid #00ff66!important}
        .leaflet-popup-close-button{color:#ff3300!important;font-size:18px!important}
      `}</style>

      {/* ── TOP BAR ── */}
      <div style={{ padding: '12px 20px', borderBottom: '1px solid #00ff6622', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.4rem', color: '#00ff66', letterSpacing: '3px' }}>
            GIS TACTICAL RADAR MAP
          </h1>
          <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: '#666', letterSpacing: '1px' }}>
            Real-time radar deployment visualization across Pakistan & China
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <Link to="/radars" style={{ padding: '6px 14px', fontSize: '0.78rem', border: '1px solid #444', color: '#888', textDecoration: 'none', fontFamily: 'inherit' }}>
            DATABASE VIEW
          </Link>
          <Link to={returnPath} style={{ padding: '6px 14px', fontSize: '0.78rem', border: '1px solid #00ff66', color: '#00ff66', textDecoration: 'none', fontFamily: 'inherit' }}>
            ← COMMAND CENTER
          </Link>
        </div>
      </div>

      {/* ── MAIN BODY: Sidebar + Map ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>

        {/* ── LEFT SIDEBAR ── */}
        <div style={{ width: '280px', borderRight: '1px solid #00ff6622', display: 'flex', flexDirection: 'column', overflow: 'hidden', flexShrink: 0 }}>

          {/* Controls Section */}
          <div style={{ padding: '14px', borderBottom: '1px solid #00ff6622' }}>
            <div style={{ fontSize: '0.7rem', color: '#00ff66', letterSpacing: '2px', marginBottom: '10px' }}>▸ MAP CONTROLS</div>
            
            <label style={{ display: 'block', fontSize: '0.72rem', color: '#666', marginBottom: '4px' }}>FILTER BY PLATFORM</label>
            <select value={filterPlatform} onChange={e => setFilterPlatform(e.target.value)}
              style={{ width: '100%', padding: '7px', background: '#111', border: '1px solid #333', color: '#ccc', fontFamily: 'inherit', fontSize: '0.8rem', marginBottom: '10px' }}>
              <option value="ALL">All Platforms</option>
              <option value="GROUND">Ground-Based Only</option>
              <option value="AIRBORNE">Airborne Only</option>
            </select>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button onClick={() => setShowCoverage(!showCoverage)}
                style={{ flex: 1, padding: '7px', fontSize: '0.72rem', fontFamily: 'inherit', cursor: 'pointer',
                  background: showCoverage ? 'rgba(0,255,102,0.1)' : '#111',
                  border: `1px solid ${showCoverage ? '#00ff66' : '#333'}`,
                  color: showCoverage ? '#00ff66' : '#666' }}>
                {showCoverage ? '● COVERAGE ON' : '○ COVERAGE OFF'}
              </button>
              <button onClick={() => setShowGaps(!showGaps)}
                style={{ flex: 1, padding: '7px', fontSize: '0.72rem', fontFamily: 'inherit', cursor: 'pointer',
                  background: showGaps ? 'rgba(255,51,0,0.1)' : '#111',
                  border: `1px solid ${showGaps ? '#ff3300' : '#333'}`,
                  color: showGaps ? '#ff3300' : '#666' }}>
                {showGaps ? '● GAPS ON' : '○ GAPS OFF'}
              </button>
            </div>
          </div>

          {/* Intel Summary */}
          <div style={{ padding: '14px', borderBottom: '1px solid #00ff6622' }}>
            <div style={{ fontSize: '0.7rem', color: '#00ff66', letterSpacing: '2px', marginBottom: '10px' }}>▸ INTELLIGENCE SUMMARY</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <div style={{ background: '#111', padding: '10px', textAlign: 'center', border: '1px solid #222' }}>
                <div style={{ fontSize: '1.4rem', color: '#00ff66', fontWeight: 'bold' }}>{pakCount}</div>
                <div style={{ fontSize: '0.65rem', color: '#666' }}>PAKISTAN</div>
              </div>
              <div style={{ background: '#111', padding: '10px', textAlign: 'center', border: '1px solid #222' }}>
                <div style={{ fontSize: '1.4rem', color: '#00ccff', fontWeight: 'bold' }}>{chinaCount}</div>
                <div style={{ fontSize: '0.65rem', color: '#666' }}>CHINA</div>
              </div>
              <div style={{ background: '#111', padding: '10px', textAlign: 'center', border: '1px solid #222' }}>
                <div style={{ fontSize: '1.4rem', color: 'white', fontWeight: 'bold' }}>{filtered.length}</div>
                <div style={{ fontSize: '0.65rem', color: '#666' }}>SHOWING</div>
              </div>
              <div style={{ background: '#111', padding: '10px', textAlign: 'center', border: '1px solid #222' }}>
                <div style={{ fontSize: '1.4rem', color: showGaps ? '#ff3300' : '#444', fontWeight: 'bold' }}>{showGaps ? gapPoints.length : '—'}</div>
                <div style={{ fontSize: '0.65rem', color: '#666' }}>GAP ZONES</div>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div style={{ padding: '14px', borderBottom: '1px solid #00ff6622' }}>
            <div style={{ fontSize: '0.7rem', color: '#00ff66', letterSpacing: '2px', marginBottom: '10px' }}>▸ COVERAGE LEGEND</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.75rem' }}>
              {[
                { color: '#ff3300', label: 'Anti-Stealth / Early Warning', icon: '◉' },
                { color: '#ff00ff', label: 'AEW&C (Airborne Radar)', icon: '▲' },
                { color: '#00ff66', label: 'Surveillance Radar', icon: '◉' },
                { color: '#00ccff', label: 'Fighter AESA Radar', icon: '▲' },
              ].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#aaa' }}>
                  <span style={{ color: item.color, fontSize: '0.9rem' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              ))}
              <div style={{ borderTop: '1px solid #222', marginTop: '4px', paddingTop: '6px', display: 'flex', alignItems: 'center', gap: '8px', color: '#aaa' }}>
                <span style={{ display: 'inline-block', width: '12px', height: '12px', border: '1px dashed #555', borderRadius: '50%' }}></span>
                <span>Coverage Range Circle</span>
              </div>
              {showGaps && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ff3300' }}>
                  <span style={{ display: 'inline-block', width: '12px', height: '12px', background: 'rgba(255,51,0,0.3)', borderRadius: '50%' }}></span>
                  <span>Uncovered Gap Zone</span>
                </div>
              )}
            </div>
          </div>

          {/* Selected Radar Detail */}
          <div style={{ flex: 1, overflow: 'auto', padding: '14px' }}>
            <div style={{ fontSize: '0.7rem', color: '#00ff66', letterSpacing: '2px', marginBottom: '10px' }}>▸ SELECTED RADAR</div>
            {selectedRadar ? (
              <div style={{ fontSize: '0.78rem', color: '#ccc', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ fontSize: '1rem', color: '#00ff66', fontWeight: 'bold', paddingBottom: '6px', borderBottom: '1px solid #222' }}>
                  {selectedRadar.radarName}
                </div>
                <div><span style={{ color: '#666' }}>Country:</span> {selectedRadar.country}</div>
                <div><span style={{ color: '#666' }}>Type:</span> {selectedRadar.type}</div>
                <div><span style={{ color: '#666' }}>Band:</span> {selectedRadar.frequencyBand}</div>
                <div><span style={{ color: '#666' }}>Freq Range:</span> {selectedRadar.approxFrequencyRange}</div>
                <div><span style={{ color: '#666' }}>Det. Range:</span> {selectedRadar.detectionRangeKm} km</div>
                <div><span style={{ color: '#666' }}>Platform:</span> {selectedRadar.platform}</div>
                <div><span style={{ color: '#666' }}>Signal:</span> {selectedRadar.signalType || 'N/A'}</div>
                <div><span style={{ color: '#666' }}>Scan Rate:</span> {selectedRadar.scanRateRpm}</div>
                {selectedRadar.beamWidth && <div><span style={{ color: '#666' }}>Beam Width:</span> {selectedRadar.beamWidth}°</div>}
                {selectedRadar.pulseWidth && <div><span style={{ color: '#666' }}>Pulse Width:</span> {selectedRadar.pulseWidth} μs</div>}
                {selectedRadar.pri && <div><span style={{ color: '#666' }}>PRI:</span> {selectedRadar.pri} μs</div>}
                {selectedRadar.maxAltitude && <div><span style={{ color: '#666' }}>Alt Range:</span> {selectedRadar.minAltitude}m – {selectedRadar.maxAltitude}m</div>}
                <div style={{ marginTop: '4px', paddingTop: '6px', borderTop: '1px solid #222' }}>
                  <span style={{ color: '#666' }}>Threat: </span>
                  <span style={{ color: selectedRadar.threatLevel === 'HIGH' ? '#ff3300' : selectedRadar.threatLevel === 'MEDIUM' ? '#ffaa00' : '#00ff66', fontWeight: 'bold' }}>
                    {selectedRadar.threatLevel}
                  </span>
                  <span style={{ color: '#444', marginLeft: '10px' }}>
                    {selectedRadar.latitude?.toFixed(4)}°N, {selectedRadar.longitude?.toFixed(4)}°E
                  </span>
                </div>
              </div>
            ) : (
              <div style={{ color: '#444', fontSize: '0.78rem', textAlign: 'center', paddingTop: '20px' }}>
                Click any radar marker on the map to view its full specifications here.
              </div>
            )}
          </div>
        </div>

        {/* ── MAP AREA ── */}
        <div style={{ flex: 1, position: 'relative' }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#00ff66' }}>
              LOADING TACTICAL DATA...
            </div>
          ) : (
            <MapContainer center={[33.0, 90.0]} zoom={4} style={{ height: '100%', width: '100%' }} zoomControl={true}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; OSM &copy; CARTO'
              />

              {/* Pakistan border outline */}
              <Polygon positions={pakBorder} pathOptions={{ color: '#00ff6633', fillColor: 'transparent', weight: 1.5, dashArray: '6, 10' }} />

              {/* Coverage circles */}
              {showCoverage && filtered.map(r => {
                const rng = parseRange(r.detectionRangeKm);
                if (rng === 0) return null;
                const c = coverageColor(r.type);
                return (
                  <Circle key={`c-${r.id}`} center={[r.latitude, r.longitude]} radius={rng * 1000}
                    pathOptions={{ color: c, fillColor: c, fillOpacity: 0.06, weight: 1.5, opacity: 0.45, dashArray: '8, 12' }}
                  />
                );
              })}

              {/* Gap zones */}
              {showGaps && gapPoints.map((p, i) => (
                <Circle key={`g-${i}`} center={p} radius={35000}
                  pathOptions={{ color: '#ff3300', fillColor: '#ff3300', fillOpacity: 0.12, weight: 0 }}
                />
              ))}

              {/* Radar markers */}
              {filtered.map(r => (
                <Marker key={`m-${r.id}`} position={[r.latitude, r.longitude]}
                  icon={createRadarIcon(r.threatLevel, r.platform)}
                  eventHandlers={{ click: () => setSelectedRadar(r) }}
                >
                  <Popup maxWidth={280}>
                    <div style={{ minWidth: '200px' }}>
                      <div style={{ fontSize: '1rem', fontWeight: 'bold', marginBottom: '6px', borderBottom: '1px solid #00ff6633', paddingBottom: '4px', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{r.radarName}</span>
                        <span style={{ fontSize: '0.6rem', padding: '1px 5px', border: `1px solid ${r.threatLevel==='HIGH'?'#ff3300':r.threatLevel==='MEDIUM'?'#ffaa00':'#00ff66'}`, color: r.threatLevel==='HIGH'?'#ff3300':r.threatLevel==='MEDIUM'?'#ffaa00':'#00ff66' }}>{r.threatLevel}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <div><span style={{ color: '#666' }}>Type:</span> {r.type}</div>
                        <div><span style={{ color: '#666' }}>Band:</span> {r.frequencyBand}</div>
                        <div><span style={{ color: '#666' }}>Range:</span> {r.detectionRangeKm} km</div>
                        <div><span style={{ color: '#666' }}>Platform:</span> {r.platform}</div>
                        <div style={{ fontSize: '0.7rem', color: '#444', marginTop: '4px' }}>Click to see full specs in sidebar →</div>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default RadarMapView;
