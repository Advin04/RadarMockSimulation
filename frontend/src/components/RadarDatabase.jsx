import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { API_BASE_URL } from '../config';

const RadarDatabase = () => {
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState('');
  const [radars, setRadars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch unique countries on load
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${API_BASE_URL}/api/radars/countries`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setCountries(res.data);
      } catch (err) {
        console.error("Failed to fetch countries", err);
      }
    };
    fetchCountries();
  }, []);

  // Fetch radars when user submits
  const handleScan = async () => {
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const url = selectedCountry 
        ? `${API_BASE_URL}/api/radars?country=${selectedCountry}` 
        : `${API_BASE_URL}/api/radars`;
      
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRadars(res.data);
      
      if (res.data.length === 0) {
        setError('NO RADARS FOUND FOR SELECTED PARAMETERS.');
      }
    } catch (err) {
      setError('SYSTEM ERROR: UNABLE TO RETRIEVE RADAR DATA.');
    } finally {
      setLoading(false);
    }
  };

  const role = localStorage.getItem('role');
  const returnPath = role === 'ADMIN' ? '/admin' : '/dashboard';

  return (
    <div className="dashboard-container">
      <header className="header">
        <div className="title-section">
          <h1>RADAR DATABASE</h1>
          <div style={{ color: 'var(--text-secondary)' }}>
            E-WARFARE INTELLIGENCE TERMINAL
          </div>
        </div>
        <div className="status-container" style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <Link to="/radar-map" className="btn-transmit" style={{ textDecoration: 'none', padding: '5px 15px', fontSize: '0.85rem', background: 'transparent', border: '1px solid var(--text-secondary)', color: 'var(--text-secondary)' }}>
            TACTICAL MAP
          </Link>
          <Link to={returnPath} className="btn-transmit" style={{ textDecoration: 'none', padding: '5px 15px', fontSize: '0.9rem' }}>
            RETURN TO COMMAND
          </Link>
        </div>
      </header>

      <div className="panel" style={{ marginBottom: '30px', display: 'flex', gap: '20px', alignItems: 'flex-end' }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', color: 'var(--text-secondary)', marginBottom: '8px' }}>TARGET COUNTRY</label>
          <select 
            className="form-input" 
            style={{ 
              width: '100%', 
              padding: '12px', 
              background: 'transparent', 
              border: '1px solid var(--border-color)', 
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
              outline: 'none'
            }}
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
          >
            <option value="" style={{ color: 'black' }}>-- GLOBAL SCAN (ALL COUNTRIES) --</option>
            {countries.map(c => (
              <option key={c} value={c} style={{ color: 'black' }}>{c}</option>
            ))}
          </select>
        </div>
        <button 
          className="btn-transmit" 
          onClick={handleScan}
          style={{ width: '200px' }}
          disabled={loading}
        >
          {loading ? 'SCANNING...' : 'INITIATE SCAN'}
        </button>
      </div>

      {error && (
        <div className="error-alert" style={{ background: 'rgba(255, 51, 0, 0.1)', border: '1px solid var(--alert-color)', color: 'var(--alert-color)', padding: '15px', marginBottom: '20px', textAlign: 'center', textShadow: 'var(--alert-glow)' }}>
          {error}
        </div>
      )}

      {/* Grid of Radars */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '20px' }}>
        {radars.map(radar => (
          <div key={radar.id} className="panel" style={{ padding: '20px' }}>
            {/* Header: Name + Threat + Status */}
            <div style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '10px', marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ color: 'var(--text-primary)', margin: 0, textShadow: 'var(--accent-glow)' }}>{radar.radarName}</h3>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                {radar.threatLevel && (
                  <span style={{ 
                    padding: '2px 8px', fontSize: '0.7rem', fontWeight: 'bold',
                    border: `1px solid ${radar.threatLevel === 'HIGH' ? '#ff3300' : radar.threatLevel === 'MEDIUM' ? '#ffaa00' : '#00ff66'}`,
                    color: radar.threatLevel === 'HIGH' ? '#ff3300' : radar.threatLevel === 'MEDIUM' ? '#ffaa00' : '#00ff66',
                    background: radar.threatLevel === 'HIGH' ? 'rgba(255,51,0,0.1)' : radar.threatLevel === 'MEDIUM' ? 'rgba(255,170,0,0.1)' : 'rgba(0,255,102,0.1)'
                  }}>
                    {radar.threatLevel}
                  </span>
                )}
                <span className={`status-dot ${radar.operationalStatus === 'ACTIVE' ? 'online' : ''}`}></span>
              </div>
            </div>
            
            {/* Core Info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <div><strong>COUNTRY:</strong> <span style={{ color: 'var(--text-primary)' }}>{radar.country}</span></div>
              <div><strong>TYPE:</strong> <span style={{ color: 'white' }}>{radar.type}</span></div>
              <div><strong>PLATFORM:</strong> <span style={{ color: 'white' }}>{radar.platform}</span></div>
              <div><strong>STATUS:</strong> <span style={{ color: radar.operationalStatus === 'ACTIVE' ? '#00ff66' : '#ff3300' }}>{radar.operationalStatus || 'UNKNOWN'}</span></div>
              <div><strong>DETECTION RANGE:</strong> <span style={{ color: 'white' }}>{radar.detectionRangeKm} km</span></div>

              {/* Signal Parameters Section */}
              <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dotted var(--border-color)' }}>
                <div style={{ color: 'var(--text-primary)', fontSize: '0.75rem', marginBottom: '6px', letterSpacing: '2px' }}>▸ SIGNAL PARAMETERS</div>
                <div><strong>FREQ BAND:</strong> <span style={{ color: 'white' }}>{radar.frequencyBand}</span></div>
                <div><strong>FREQ RANGE:</strong> <span style={{ color: 'white' }}>{radar.approxFrequencyRange}</span></div>
                <div><strong>SIGNAL TYPE:</strong> <span style={{ color: 'white' }}>{radar.signalType || 'N/A'}</span></div>
                <div><strong>SCAN RATE:</strong> <span style={{ color: 'white' }}>{radar.scanRateRpm} RPM</span></div>
                {radar.beamWidth && <div><strong>BEAM WIDTH:</strong> <span style={{ color: 'white' }}>{radar.beamWidth}°</span></div>}
                {radar.pulseWidth && <div><strong>PULSE WIDTH:</strong> <span style={{ color: 'white' }}>{radar.pulseWidth} μs</span></div>}
                {radar.pri && <div><strong>PRI:</strong> <span style={{ color: 'white' }}>{radar.pri} μs</span></div>}
              </div>

              {/* Coverage Section */}
              {(radar.maxAltitude || radar.latitude) && (
                <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dotted var(--border-color)' }}>
                  <div style={{ color: 'var(--text-primary)', fontSize: '0.75rem', marginBottom: '6px', letterSpacing: '2px' }}>▸ COVERAGE & LOCATION</div>
                  {radar.maxAltitude && <div><strong>ALT COVERAGE:</strong> <span style={{ color: 'white' }}>{radar.minAltitude}m — {radar.maxAltitude}m</span></div>}
                  {radar.latitude && <div><strong>COORDS:</strong> <span style={{ color: 'white' }}>{radar.latitude?.toFixed(4)}°N, {radar.longitude?.toFixed(4)}°E</span></div>}
                </div>
              )}

              {/* Notes */}
              <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px dotted var(--border-color)' }}>
                <strong>NOTES:</strong> <br/>
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem' }}>{radar.notes}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RadarDatabase;
