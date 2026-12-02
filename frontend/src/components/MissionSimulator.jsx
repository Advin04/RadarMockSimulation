import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Polyline, Circle, Polygon, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { FiPlay, FiStopCircle, FiTrash2, FiNavigation, FiSliders, FiCpu, FiAlertTriangle, FiCompass } from 'react-icons/fi';
import { API_BASE_URL } from '../config';

// Simple custom Plane icon for Leaflet animation
const createPlaneIcon = (angle = 0) => {
  return L.divIcon({
    className: '',
    html: `<div style="transform: rotate(${angle}deg); transition: transform 0.1s linear; display: flex; justify-content: center; align-items: center;">
             <svg width="34" height="34" viewBox="0 0 24 24" fill="#00ff66" stroke="#003311" stroke-width="1.5">
               <path d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L14 19v-5.5l8 2.5z"/>
             </svg>
           </div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });
};

// Radar Ground marker icon
const createRadarIcon = (threat) => {
  const color = threat === 'HIGH' ? '#ff3300' : threat === 'MEDIUM' ? '#ffaa00' : '#00ff66';
  return L.divIcon({
    className: '',
    html: `<div style="position:relative;width:24px;height:24px;">
             <div style="position:absolute;inset:-4px;border-radius:50%;background:${color};opacity:0.15;animation:pulse 2s infinite"></div>
             <svg viewBox="0 0 32 32" width="24" height="24">
               <circle cx="16" cy="16" r="12" fill="none" stroke="${color}" stroke-width="1.5" opacity="0.4"/>
               <circle cx="16" cy="16" r="4" fill="${color}"/>
               <path d="M16,16 L28,10" stroke="${color}" stroke-width="1" opacity="0.6"/>
             </svg>
           </div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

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

// Sub-component to capture map click events for waypoint drawing
const MapClickHandler = ({ onMapClick, isDrawing }) => {
  useMapEvents({
    click(e) {
      if (isDrawing) {
        onMapClick(e.latlng);
      }
    }
  });
  return null;
};

const MissionSimulator = () => {
  const [radars, setRadars] = useState([]);
  const [rcs, setRcs] = useState(5.0); // reference RCS (Fighter Jet)
  const [altitude, setAltitude] = useState(5000); // meters
  const [speed, setSpeed] = useState(500); // knots
  const [jammerFactor, setJammerFactor] = useState(0.0); // Jammer noise factor: 0 (Off) to 50
  const [waypoints, setWaypoints] = useState([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [simulationResults, setSimulationResults] = useState([]);
  
  // Animation states
  const [simActive, setSimActive] = useState(false);
  const [currentPosition, setCurrentPosition] = useState(null);
  const [currentHeading, setCurrentHeading] = useState(0);
  const [activeWaypointIndex, setActiveWaypointIndex] = useState(0);
  const [currentPd, setCurrentPd] = useState(0.0);
  const [detectedByRadars, setDetectedByRadars] = useState([]);
  const [telemetryLog, setTelemetryLog] = useState([]);

  const role = localStorage.getItem('role');
  const returnPath = role === 'ADMIN' ? '/admin' : '/dashboard';

  // Load Radars
  useEffect(() => {
    (async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_BASE_URL}/api/radars`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setRadars(res.data.filter(r => r.latitude && r.longitude));
      } catch (err) {
        console.error("Failed to load radars for simulator", err);
      }
    })();
  }, []);

  // Parse Radar range
  const parseRange = (s) => {
    if (!s || s === 'Classified') return 200; // default 200km
    const p = s.replace(/[^0-9.-]/g,'').split('-');
    return parseFloat(p[p.length-1]) || 200;
  };

  // Preset selectors
  const handlePresetChange = (val) => {
    const v = parseFloat(val);
    setRcs(v);
  };

  const handleMapClick = (latlng) => {
    setWaypoints(prev => [...prev, { lat: latlng.lat, lng: latlng.lng }]);
  };

  const clearPath = () => {
    setWaypoints([]);
    setSimulationResults([]);
    setCurrentPosition(null);
    setSimActive(false);
    setCurrentPd(0);
    setDetectedByRadars([]);
    setTelemetryLog([]);
  };

  // Compile calculations when waypoints/RCS/altitude changes
  const runCalculations = async () => {
    if (waypoints.length < 2) return;
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_BASE_URL}/api/ml/simulate`, {
        aircraft_rcs: rcs,
        flight_altitude: altitude,
        waypoints: waypoints,
        jammer_factor: jammerFactor
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSimulationResults(res.data.simulation_results);
      return res.data.simulation_results;
    } catch (err) {
      console.error("Simulation calculations failed", err);
    }
  };

  // Run flight animation
  useEffect(() => {
    let interval = null;
    if (simActive && waypoints.length >= 2) {
      // Calculate full path metrics first
      (async () => {
        const results = await runCalculations();
        if (!results || results.length === 0) return;

        // Generate fine-grained animation points (interpolated)
        const animPoints = [];
        for (let i = 0; i < waypoints.length - 1; i++) {
          const start = waypoints[i];
          const end = waypoints[i+1];
          const steps = 25; // interpolation resolution
          
          // Calculate heading
          const dy = end.lat - start.lat;
          const dx = Math.cos(start.lat * Math.PI / 180) * (end.lng - start.lng);
          const heading = (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;

          for (let s = 0; s <= steps; s++) {
            const ratio = s / steps;
            animPoints.push({
              lat: start.lat + (end.lat - start.lat) * ratio,
              lng: start.lng + (end.lng - start.lng) * ratio,
              heading: heading,
              sourceWaypoint: i,
              nextWaypoint: i + 1,
              ratio: ratio
            });
          }
        }

        let stepIdx = 0;
        setCurrentPosition(animPoints[0]);
        setCurrentHeading(animPoints[0].heading);
        
        interval = setInterval(() => {
          if (stepIdx >= animPoints.length) {
            setSimActive(false);
            clearInterval(interval);
            return;
          }

          const point = animPoints[stepIdx];
          setCurrentPosition(point);
          setCurrentHeading(point.heading);
          setActiveWaypointIndex(point.sourceWaypoint);

          // Interpolate probability metrics between source and next waypoint
          const sourceRes = results[point.sourceWaypoint];
          const nextRes = results[point.nextWaypoint];
          if (sourceRes && nextRes) {
            const ratio = point.ratio;
            const interpPd = sourceRes.cumulative_pd + (nextRes.cumulative_pd - sourceRes.cumulative_pd) * ratio;
            setCurrentPd(interpPd);

            // Fetch active radar detections at current waypoint
            const activeHits = sourceRes.radar_hits.filter(h => h.pd > 0.35);
            setDetectedByRadars(activeHits);

            // Add to logging telemetry
            setTelemetryLog(prev => {
              const newLogs = [...prev, {
                time: stepIdx * 2,
                pd: interpPd * 100,
                altitude: altitude
              }];
              if (newLogs.length > 30) newLogs.shift();
              return newLogs;
            });
          }

          stepIdx++;
        }, 120 - Math.min(speed / 10, 100)); // speed control

      })();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [simActive]);

  const toggleSimulation = () => {
    if (waypoints.length < 2) return;
    if (simActive) {
      setSimActive(false);
    } else {
      setTelemetryLog([]);
      setSimActive(true);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)', fontFamily: 'var(--font-mono)' }}>
      <style>{`
        @keyframes pulse { 0%{transform:scale(1);opacity:.3} 50%{transform:scale(2.2);opacity:0} 100%{transform:scale(1);opacity:0} }
        @keyframes scan { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .hud-border { border: 1px solid var(--border-color); background: rgba(5,10,8,0.9); box-shadow: inset 0 0 15px rgba(0,255,102,0.05); }
        .danger-alert { animation: alarmFlash 1s infinite alternate; }
        @keyframes alarmFlash { 0% { border-color: #ff3300; box-shadow: 0 0 10px rgba(255,51,0,0.3); } 100% { border-color: #550000; box-shadow: 0 0 0px transparent; } }
      `}</style>

      {/* Top Header Bar */}
      <div style={{ padding: '12px 20px', borderBottom: '1px solid #00ff6622', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.4rem', color: '#00ff66', letterSpacing: '3px' }}>
            TACTICAL MISSION SIMULATION ENGINE
          </h1>
          <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: 'var(--text-secondary)', letterSpacing: '1px' }}>
            Radar Range Equation modeler & penetration path validator
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <Link to="/radar-map" style={{ padding: '6px 14px', fontSize: '0.78rem', border: '1px solid #444', color: '#888', textDecoration: 'none' }}>
            GIS DATABASE VIEW
          </Link>
          <Link to={returnPath} style={{ padding: '6px 14px', fontSize: '0.78rem', border: '1px solid #00ff66', color: '#00ff66', textDecoration: 'none' }}>
            ← COMMAND CENTER
          </Link>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        
        {/* Left Control Sidebar */}
        <div style={{ width: '320px', borderRight: '1px solid #00ff6622', display: 'flex', flexDirection: 'column', overflowY: 'auto', flexShrink: 0, padding: '15px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-primary)', letterSpacing: '2px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiSliders /> CONFIGURATION HUD
          </div>

          {/* Aircraft RCS Selector */}
          <div style={{ marginBottom: '15px' }} className="hud-border" style={{ padding: '12px', border: '1px solid #1a3326', borderRadius: '4px', marginBottom: '15px' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>AIRCRAFT PRESET PROFILE</label>
            <select 
              onChange={(e) => handlePresetChange(e.target.value)}
              style={{ width: '100%', padding: '8px', background: '#020504', border: '1px solid #1a3326', color: '#fff', fontSize: '0.85rem', outline: 'none', fontFamily: 'inherit', marginBottom: '12px' }}
            >
              <option value="5.0">Fighter Jet (RCS = 5.0 m²)</option>
              <option value="20.0">Heavy Bomber (RCS = 20.0 m²)</option>
              <option value="0.1">Cruise Missile (RCS = 0.1 m²)</option>
              <option value="0.01">Stealth Fighter (RCS = 0.01 m²)</option>
            </select>

            <label style={{ fontSize: '0.78rem', color: '#888', display: 'flex', justifyContent: 'space-between' }}>
              <span>CUSTOM RADAR CROSS SECTION:</span>
              <span style={{ color: 'var(--text-primary)' }}>{rcs} m²</span>
            </label>
            <input 
              type="range" 
              min="0.001" 
              max="50" 
              step="0.05"
              value={rcs} 
              onChange={e => setRcs(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--text-primary)', marginTop: '6px' }}
            />
          </div>

          {/* Flight profile settings */}
          <div className="hud-border" style={{ padding: '12px', border: '1px solid #1a3326', borderRadius: '4px', marginBottom: '15px' }}>
            <label style={{ fontSize: '0.78rem', color: '#888', display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span>FLIGHT ALTITUDE:</span>
              <span style={{ color: 'var(--text-primary)' }}>{altitude} m</span>
            </label>
            <input 
              type="range" 
              min="100" 
              max="15000" 
              step="100" 
              value={altitude} 
              onChange={e => setAltitude(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--text-primary)' }}
            />

            <label style={{ fontSize: '0.78rem', color: '#888', display: 'flex', justifyContent: 'space-between', marginTop: '12px', marginBottom: '4px' }}>
              <span>FLIGHT SPEED:</span>
              <span style={{ color: 'var(--text-primary)' }}>{speed} KTAS</span>
            </label>
            <input 
              type="range" 
              min="150" 
              max="1200" 
              step="50" 
              value={speed} 
              onChange={e => setSpeed(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--text-primary)' }}
            />
          </div>

          {/* Electronic Jammer Settings */}
          <div className="hud-border" style={{ padding: '12px', border: '1px solid #1a3326', borderRadius: '4px', marginBottom: '15px' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' }}>ELECTRONIC WARFARE (EW) JAMMING</label>
            <select 
              value={jammerFactor === 0 ? "0.0" : jammerFactor === 3.0 ? "3.0" : jammerFactor === 24.0 ? "24.0" : "custom"}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "0.0") setJammerFactor(0.0);
                else if (v === "3.0") setJammerFactor(3.0);
                else if (v === "24.0") setJammerFactor(24.0);
              }}
              style={{ width: '100%', padding: '8px', background: '#020504', border: '1px solid #1a3326', color: '#fff', fontSize: '0.85rem', outline: 'none', fontFamily: 'inherit', marginBottom: '12px' }}
            >
              <option value="0.0">No Jamming (Jammer OFF)</option>
              <option value="3.0">AN/ALQ-131 Pod (Noise Factor = 3.0)</option>
              <option value="24.0">ALQ-211 AIDEWS (Noise Factor = 24.0)</option>
              <option value="custom">Custom Jammer Power...</option>
            </select>

            <label style={{ fontSize: '0.78rem', color: '#888', display: 'flex', justifyContent: 'space-between' }}>
              <span>ACTIVE JAMMING POWER (K):</span>
              <span style={{ color: jammerFactor > 0 ? '#ffaa00' : 'var(--text-secondary)', fontWeight: 'bold' }}>
                {jammerFactor > 0 ? `${jammerFactor.toFixed(1)} kW/MHz` : 'OFF'}
              </span>
            </label>
            <input 
              type="range" 
              min="0.0" 
              max="50.0" 
              step="1.0"
              value={jammerFactor} 
              onChange={e => setJammerFactor(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: '#ffaa00', marginTop: '6px' }}
            />
          </div>

          {/* Waypoint Controller */}
          <div className="hud-border" style={{ padding: '12px', border: '1px solid #1a3326', borderRadius: '4px', marginBottom: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>DRAW WAYPOINTS ({waypoints.length})</span>
              <button 
                onClick={clearPath} 
                style={{ background: 'transparent', border: 'none', color: '#ff3300', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem' }}
              >
                <FiTrash2 /> CLEAR
              </button>
            </div>
            
            <button
              onClick={() => setIsDrawing(!isDrawing)}
              style={{
                width: '100%',
                padding: '10px',
                background: isDrawing ? 'rgba(255, 170, 0, 0.15)' : 'rgba(0, 255, 102, 0.08)',
                border: isDrawing ? '1px dashed #ffaa00' : '1px solid var(--text-primary)',
                color: isDrawing ? '#ffaa00' : 'var(--text-primary)',
                fontFamily: 'inherit',
                fontSize: '0.85rem',
                cursor: 'pointer',
                marginBottom: '10px'
              }}
            >
              {isDrawing ? "⚡ CLICK ON MAP TO ADD WAYPOINTS" : "🎯 ENABLE DRAW PATH MODE"}
            </button>

            <button
              onClick={clearPath}
              disabled={waypoints.length === 0}
              style={{
                width: '100%',
                padding: '10px',
                background: 'rgba(255, 51, 0, 0.08)',
                border: '1px solid #ff3300',
                color: '#ff3300',
                fontFamily: 'inherit',
                fontSize: '0.85rem',
                cursor: waypoints.length > 0 ? 'pointer' : 'not-allowed',
                opacity: waypoints.length > 0 ? 1 : 0.5,
                marginBottom: '10px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <FiTrash2 size={16} /> DELETE FLIGHT PATH
            </button>

            <button
              onClick={toggleSimulation}
              disabled={waypoints.length < 2}
              style={{
                width: '100%',
                padding: '10px',
                background: simActive ? '#ff3300' : 'var(--text-primary)',
                border: 'none',
                color: 'black',
                fontWeight: 'bold',
                fontFamily: 'inherit',
                fontSize: '0.85rem',
                cursor: waypoints.length >= 2 ? 'pointer' : 'not-allowed',
                opacity: waypoints.length >= 2 ? 1 : 0.5,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {simActive ? (
                <>
                  <FiStopCircle size={16} /> ABORT SIMULATION
                </>
              ) : (
                <>
                  <FiPlay size={16} /> EXECUTE PENETRATION RUN
                </>
              )}
            </button>
          </div>

          {/* Telemetry log HUD */}
          <div className="hud-border" style={{ padding: '12px', border: '1px solid #1a3326', borderRadius: '4px', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', letterSpacing: '1px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <FiCompass /> REALTIME RADAR DETECTION PROBABILITY
            </div>
            
            {/* Thread Bar indicator */}
            <div style={{ height: '30px', background: '#020504', border: '1px solid #1a3326', borderRadius: '3px', position: 'relative', overflow: 'hidden', marginBottom: '10px' }}>
              <div 
                style={{ 
                  height: '100%', 
                  width: `${currentPd * 100}%`, 
                  background: currentPd > 0.75 ? '#ff3300' : currentPd > 0.35 ? '#ffaa00' : '#00ff66',
                  transition: 'width 0.1s linear',
                  opacity: 0.85
                }} 
              />
              <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 'bold', color: 'white', textShadow: '0 1px 4px black' }}>
                {(currentPd * 100).toFixed(1)}% DETECTION PROB
              </span>
            </div>

            {/* List of active radar locks */}
            <div style={{ flex: 1, overflowY: 'auto', fontSize: '0.75rem', color: '#888' }}>
              {detectedByRadars.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {detectedByRadars.map((hit, idx) => (
                    <div key={idx} style={{ padding: '6px', background: 'rgba(255, 51, 0, 0.08)', borderLeft: '3px solid #ff3300', display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: '#ff3300', fontWeight: 'bold' }}>LOCK: {hit.radarName}</span>
                      <span style={{ color: '#fff' }}>{hit.distanceKm} km | P_d: {(hit.pd*100).toFixed(0)}%</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '20px 0', textAlign: 'center', color: '#444' }}>
                  NO ACTIVE RADAR LOCKS (SAFE ZONE)
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Map Simulator Area */}
        <div style={{ flex: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>
          
          {/* Map Layer */}
          <div style={{ flex: 1, position: 'relative' }}>
            <MapContainer center={[30.0, 71.0]} zoom={5} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; CARTO &copy; OpenStreetMap'
              />

              <Polygon positions={pakBorder} pathOptions={{ color: '#00ff6622', fillColor: 'transparent', weight: 1.5, dashArray: '6, 10' }} />

              {/* Waypoints clicks handler */}
              <MapClickHandler onMapClick={handleMapClick} isDrawing={isDrawing} />

              {/* Radars Threat Rings */}
              {radars.map(r => {
                const standardRange = parseRange(r.detectionRangeKm);
                // Effective Range expands/contracts with RCS ^ (1/4) and shrinks with active jamming
                const rcsFactor = Math.pow(rcs, 0.25);
                const jammerDivider = Math.sqrt(1.0 + jammerFactor);
                const effRange = (standardRange * rcsFactor) / jammerDivider;
                const color = r.threatLevel === 'HIGH' ? '#ff3300' : r.threatLevel === 'MEDIUM' ? '#ffaa00' : '#00ff66';

                return (
                  <React.Fragment key={r.id}>
                    {/* Active dynamic range circle */}
                    <Circle 
                      center={[r.latitude, r.longitude]} 
                      radius={effRange * 1000}
                      pathOptions={{
                        color: color,
                        fillColor: color,
                        fillOpacity: 0.04,
                        weight: 1.2,
                        opacity: 0.35,
                        dashArray: '6, 8'
                      }}
                    />
                    <Marker position={[r.latitude, r.longitude]} icon={createRadarIcon(r.threatLevel)} />
                  </React.Fragment>
                );
              })}

              {/* Draw polyline paths */}
              {waypoints.length > 0 && (
                <>
                  <Polyline 
                    positions={waypoints} 
                    pathOptions={{ color: '#00ff66', weight: 2.5, opacity: 0.8, dashArray: '4, 6' }} 
                  />
                  {waypoints.map((wp, i) => (
                    <Circle 
                      key={`wp-${i}`} 
                      center={[wp.lat, wp.lng]} 
                      radius={2000} 
                      pathOptions={{ color: '#00ff66', fillColor: '#050a08', fillOpacity: 1.0, weight: 2 }} 
                    />
                  ))}
                </>
              )}

              {/* Animated Plane Marker */}
              {currentPosition && (
                <Marker 
                  position={[currentPosition.lat, currentPosition.lng]} 
                  icon={createPlaneIcon(currentHeading)} 
                />
              )}
            </MapContainer>

            {/* Tactical Warning Overlay HUD */}
            {currentPd > 0.5 && (
              <div 
                className="danger-alert"
                style={{
                  position: 'absolute',
                  top: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(255, 51, 0, 0.95)',
                  border: '2px solid #ff3300',
                  color: 'white',
                  padding: '10px 25px',
                  fontWeight: 'bold',
                  zIndex: 1000,
                  fontSize: '1rem',
                  letterSpacing: '1px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  boxShadow: '0 4px 15px rgba(255,51,0,0.5)'
                }}
              >
                <FiAlertTriangle style={{ animation: 'pulse 1.2s infinite' }} /> WARNING: AIR ASSET RADAR LOCK - DETECTION PROBABILITY {(currentPd * 100).toFixed(0)}%
              </div>
            )}

            {/* Secure Corridor Overlay HUD */}
            {simActive && currentPd <= 0.1 && (
              <div 
                style={{
                  position: 'absolute',
                  top: '20px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'rgba(2, 36, 15, 0.9)',
                  border: '1.5px solid var(--text-primary)',
                  color: 'var(--text-primary)',
                  padding: '10px 25px',
                  fontWeight: 'bold',
                  zIndex: 1000,
                  fontSize: '0.9rem',
                  letterSpacing: '1px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: 'var(--accent-glow)'
                }}
              >
                <FiCpu /> SECURE RADAR CORRIDOR - SIGNALS SHIELDED
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default MissionSimulator;
