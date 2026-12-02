import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FiSliders, FiCpu, FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';
import { API_BASE_URL } from '../config';

const EmitterClassifier = () => {
  const [frequency, setFrequency] = useState('');
  const [pri, setPri] = useState('');
  const [pulseWidth, setPulseWidth] = useState('');
  const [beamWidth, setBeamWidth] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  
  // Phase 4: EW Countermeasures states
  const [showCountermeasures, setShowCountermeasures] = useState(false);
  const [countermeasureData, setCountermeasureData] = useState(null);
  const [ewLoading, setEwLoading] = useState(false);
  const [snr, setSnr] = useState(30.0);
  
  const canvasRef = useRef(null);
  const role = localStorage.getItem('role');
  const returnPath = role === 'ADMIN' ? '/admin' : '/dashboard';

  // Fetch EW recommendations from Spring Boot backend
  const handleFetchCountermeasures = async () => {
    if (!result?.predicted_radar) return;
    setEwLoading(true);
    setShowCountermeasures(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE_URL}/api/ew/recommend?radarName=${result.predicted_radar}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCountermeasureData(res.data);
    } catch (err) {
      console.error("Failed to fetch countermeasures", err);
      setCountermeasureData(null);
    } finally {
      setEwLoading(false);
    }
  };

  // Predict emitter
  const handleClassify = async (e) => {
    e.preventDefault();
    if (!frequency || !pri || !pulseWidth || !beamWidth) {
      setError('ALL METRICS MUST BE RECORDED.');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(`${API_BASE_URL}/api/ml/classify`, {
        frequency: parseFloat(frequency),
        pri: parseFloat(pri),
        pulse_width: parseFloat(pulseWidth),
        beam_width: parseFloat(beamWidth),
        snr: parseFloat(snr)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'EMITTER CLASSIFICATION SYSTEM OFFLINE.');
    } finally {
      setLoading(false);
    }
  };

  // Interactive Oscilloscope Canvas drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let offset = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw gridlines
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.05)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      // Draw baseline
      ctx.strokeStyle = 'rgba(0, 255, 102, 0.2)';
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      // Read pulse stats (or fallback to default testing values)
      const numPri = parseFloat(pri) || 500;
      const numPw = parseFloat(pulseWidth) || 10;
      
      // Normalize pulse stats for drawing
      const period = Math.max(30, Math.min(200, numPri / 10)); 
      const width = Math.max(2, Math.min(period - 10, numPw * 1.5)); 

      const noiseAmp = Math.max(0, (40 - snr) / 4.0); // signal noise intensity

      const drawNoisySegment = (x1, y1, x2, y2) => {
        const dist = Math.hypot(x2 - x1, y2 - y1);
        if (dist < 2 || noiseAmp === 0) {
          ctx.lineTo(x2, y2);
          return;
        }
        const steps = Math.ceil(dist / 3);
        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          const tx = x1 + (x2 - x1) * t;
          const ty = y1 + (y2 - y1) * t;
          const nx = tx + (Math.random() - 0.5) * noiseAmp;
          const ny = ty + (Math.random() - 0.5) * noiseAmp;
          ctx.lineTo(nx, ny);
        }
      };

      ctx.strokeStyle = '#00ff66';
      ctx.lineWidth = 2;
      ctx.shadowBlur = noiseAmp > 0 ? 0 : 4; // disable glow for clean noise presentation
      ctx.shadowColor = '#00ff66';
      ctx.beginPath();

      let x = -offset;
      let curX = x;
      let curY = canvas.height / 2;
      ctx.moveTo(curX, curY);

      while (x < canvas.width + period) {
        // Line leading to pulse
        drawNoisySegment(curX, curY, x, canvas.height / 2);
        curX = x; curY = canvas.height / 2;
        
        // Rise
        drawNoisySegment(curX, curY, x, canvas.height / 2 - 30);
        curY = canvas.height / 2 - 30;
        
        // Pulse width duration
        x += width;
        drawNoisySegment(curX, curY, x, canvas.height / 2 - 30);
        curX = x;
        
        // Fall
        drawNoisySegment(curX, curY, x, canvas.height / 2);
        curY = canvas.height / 2;
        
        // Rest of the period
        x += (period - width);
        drawNoisySegment(curX, curY, x, canvas.height / 2);
        curX = x;
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // reset glow

      offset = (offset + 1) % period;
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [pri, pulseWidth, snr]);

  return (
    <div className="dashboard-container">
      <header className="header">
        <div className="title-section">
          <h1>EMITTER CLASSIFIER</h1>
          <div style={{ color: 'var(--text-secondary)' }}>
            AI-POWERED RADAR THREAT FINGERPRINTING SYSTEM
          </div>
        </div>
        <div className="status-container" style={{ textAlign: 'right' }}>
          <Link to={returnPath} className="btn-transmit" style={{ textDecoration: 'none', padding: '5px 15px', fontSize: '0.9rem' }}>
            RETURN TO COMMAND
          </Link>
        </div>
      </header>


      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', alignItems: 'start' }}>
        
        {/* Left Side: Parameters Input Form & Signal Visualizer */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <form className="panel" onSubmit={handleClassify}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-primary)', letterSpacing: '2px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FiSliders /> EMITTER METRICS INPUT
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  FREQUENCY BAND MIDPOINT (MHz)
                </label>
                <input 
                  type="number" step="any" className="form-input" placeholder="e.g. 3000" 
                  value={frequency} onChange={(e) => setFrequency(e.target.value)} 
                  style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', fontFamily: 'inherit' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  PULSE REPETITION INTERVAL (μs)
                </label>
                <input 
                  type="number" step="any" className="form-input" placeholder="e.g. 500" 
                  value={pri} onChange={(e) => setPri(e.target.value)}
                  style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', fontFamily: 'inherit' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  PULSE WIDTH (μs)
                </label>
                <input 
                  type="number" step="any" className="form-input" placeholder="e.g. 10" 
                  value={pulseWidth} onChange={(e) => setPulseWidth(e.target.value)}
                  style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', fontFamily: 'inherit' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                  BEAM WIDTH (deg)
                </label>
                <input 
                  type="number" step="any" className="form-input" placeholder="e.g. 3.0" 
                  value={beamWidth} onChange={(e) => setBeamWidth(e.target.value)}
                  style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid var(--border-color)', color: 'white', fontFamily: 'inherit' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px', borderTop: '1px solid rgba(0,255,102,0.1)', paddingTop: '15px' }}>
              <label style={{ fontSize: '0.78rem', color: '#888', display: 'flex', justifyContent: 'space-between' }}>
                <span>RF SIGNAL QUALITY / NOISE LEVEL:</span>
                <span style={{ color: snr < 15 ? 'var(--alert-color)' : snr < 30 ? '#ffaa00' : '#00ff66', fontWeight: 'bold' }}>
                  {snr === 40 ? 'Clean (40 dB)' : `${snr} dB (${snr < 15 ? 'Severe Noise' : snr < 30 ? 'Moderate Noise' : 'Low Noise'})`}
                </span>
              </label>
              <input 
                type="range" 
                min="-10" 
                max="40" 
                step="5"
                value={snr} 
                onChange={e => setSnr(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: '#00ff66', marginTop: '6px' }}
              />
              <span style={{ fontSize: '0.65rem', color: '#555', display: 'block', marginTop: '4px' }}>
                *Low SNR simulates signal propagation impairments and noise jamming, causing RF parameter measurement jitter.
              </span>
            </div>

            {error && (
              <div style={{ border: '1px solid var(--alert-color)', background: 'rgba(255,51,0,0.1)', color: 'var(--alert-color)', padding: '10px', fontSize: '0.8rem', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FiAlertTriangle /> {error}
              </div>
            )}

            <button type="submit" className="btn-transmit" style={{ width: '100%', padding: '12px' }} disabled={loading}>
              {loading ? (
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <FiRefreshCw style={{ animation: 'spin 1.5s linear infinite' }} /> ANALYZING EMITTER...
                </span>
              ) : 'RUN CLASSIFICATION ENGINE'}
            </button>
          </form>

          {/* Oscilloscope Panel */}
          <div className="panel" style={{ padding: '15px' }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-primary)', letterSpacing: '2px', marginBottom: '10px' }}>
              ▸ LIVE SIGNAL EMITTER OSCILLOSCOPE
            </div>
            <canvas ref={canvasRef} width="450" height="100" style={{ width: '100%', background: '#030604', border: '1px solid var(--border-color)' }}></canvas>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginTop: '6px', textAlign: 'right' }}>
              GRID RESOLUTION: 10μs/DIV | DYNAMIC WAVEFORM SYNTHESIS
            </div>
          </div>
        </div>

        {/* Right Side: Prediction Output / AI Analysis */}
        <div className="panel" style={{ minHeight: '390px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-primary)', letterSpacing: '2px', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <FiCpu /> ML DECISION SUPPORT ENGINE OUTPUT
          </div>

          {!result && !loading && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#336644', fontSize: '0.85rem', flexDirection: 'column', gap: '10px' }}>
              <div>WAITING FOR FINGERPRINT ANALYSIS RUN</div>
              <div style={{ fontSize: '0.7rem' }}>Input signal parameters and click run to classify.</div>
            </div>
          )}

          {loading && (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', fontSize: '0.85rem', flexDirection: 'column', gap: '15px' }}>
              <div style={{ border: '2px solid transparent', borderTop: '2px solid var(--text-primary)', borderRadius: '50%', width: '40px', height: '40px', animation: 'spin 1s linear infinite' }}></div>
              <div>DECRYPTING SIGNAL SPECTRUM DATA...</div>
            </div>
          )}

          {result && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Main Classification Card */}
              <div style={{ background: 'rgba(0, 255, 102, 0.03)', border: '1px solid var(--border-color)', padding: '15px', borderRadius: '4px' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '4px' }}>PREDICTED EMITTER MODEL</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'white', textShadow: 'var(--accent-glow)' }}>
                  {result.predicted_radar}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    CONFIDENCE MATCH: <span style={{ color: 'white', fontWeight: 'bold' }}>{(result.confidence * 100).toFixed(2)}%</span>
                  </div>
                  <div style={{
                    fontSize: '0.7rem', padding: '2px 8px', fontWeight: 'bold', border: '1px solid var(--text-primary)',
                    color: 'var(--text-primary)', background: 'rgba(0, 255, 102, 0.1)'
                  }}>
                    ML IDENTIFIED
                  </div>
                </div>
                {/* Confidence Bar */}
                <div style={{ width: '100%', height: '6px', background: '#112211', marginTop: '10px', borderRadius: '3px', overflow: 'hidden' }}>
                  <div style={{ width: `${result.confidence * 100}%`, height: '100%', background: 'var(--text-primary)', boxShadow: 'var(--accent-glow)' }}></div>
                </div>
              </div>

              {/* Probabilities Distribution */}
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '10px', letterSpacing: '1px' }}>
                  ALTERNATIVE EMITTER MATCH PROBABILITIES
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {Object.entries(result.probabilities)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5) // Show top 5 candidates
                    .map(([radarName, prob]) => (
                      <div key={radarName} style={{ fontSize: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
                          <span style={{ color: prob > 0.1 ? 'white' : '#666' }}>{radarName}</span>
                          <span style={{ color: prob > 0.1 ? 'var(--text-primary)' : '#666' }}>{(prob * 100).toFixed(1)}%</span>
                        </div>
                        <div style={{ width: '100%', height: '4px', background: '#111', borderRadius: '2px', overflow: 'hidden' }}>
                          <div style={{ 
                            width: `${prob * 100}%`, 
                            height: '100%', 
                            background: prob > 0.5 ? 'var(--text-primary)' : prob > 0.1 ? '#ffaa00' : '#444' 
                          }}></div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              {/* Action Hand-off Buttons */}
              <div style={{ marginTop: 'auto', display: 'flex', gap: '10px' }}>
                <Link to="/radar-map" className="btn-transmit" style={{ flex: 1, textDecoration: 'none', textAlign: 'center', padding: '10px', fontSize: '0.8rem' }}>
                  VIEW ON MAP
                </Link>
                <button 
                  className="btn-transmit" 
                  style={{ flex: 1, background: 'transparent', border: '1px solid var(--text-secondary)', color: 'var(--text-secondary)', padding: '10px', fontSize: '0.8rem' }}
                  onClick={handleFetchCountermeasures}
                >
                  EW RECOMMENDATIONS
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Phase 4: EW Countermeasures Modal Overlay */}
      {showCountermeasures && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(5, 10, 8, 0.85)', backdropFilter: 'blur(5px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
        }}>
          <div className="panel" style={{
            width: '90%', maxWidth: '600px', padding: '25px',
            border: '1px solid var(--text-primary)',
            boxShadow: '0 0 35px rgba(0, 255, 102, 0.25)',
            background: 'var(--panel-bg)'
          }}>
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px', marginBottom: '20px' }}>
              <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FiAlertTriangle style={{ color: 'var(--warning-color)' }} /> EW COUNTERMEASURES ADVISORY
              </div>
              <button 
                onClick={() => setShowCountermeasures(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--alert-color)', cursor: 'pointer', fontSize: '1.2rem', fontFamily: 'inherit' }}
              >
                [CLOSE]
              </button>
            </div>

            {ewLoading ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-primary)' }}>
                LOADING TACTICAL RECOMMENDATIONS...
              </div>
            ) : countermeasureData ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Radar target name */}
                <div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>TARGET THREAT MODEL</span>
                  <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white' }}>{countermeasureData.radarName}</div>
                </div>

                {/* Jamming technique */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>RECOMMENDED JAMMING TECHNIQUE</span>
                  <div style={{ fontSize: '1rem', color: 'white', fontWeight: 'bold', marginTop: '4px' }}>
                    {countermeasureData.jammingTechnique || 'NONE'}
                  </div>
                </div>

                {/* Deception method */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>DECEPTION METHOD</span>
                  <div style={{ fontSize: '1rem', color: 'white', fontWeight: 'bold', marginTop: '4px' }}>
                    {countermeasureData.deceptionMethod || 'NONE'}
                  </div>
                </div>

                {/* Effectiveness Rating */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                    <span>EFFECTIVENESS ESTIMATE</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>{countermeasureData.effectivenessRating}%</span>
                  </div>
                  <div style={{ width: '100%', height: '8px', background: '#112211', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{
                      width: `${countermeasureData.effectivenessRating}%`,
                      height: '100%',
                      background: 'var(--text-primary)',
                      boxShadow: 'var(--accent-glow)'
                    }}></div>
                  </div>
                </div>

                {/* Required equipment */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>REQUIRED EW ASSETS / EQUIPMENT</span>
                  <div style={{ fontSize: '1rem', color: 'white', fontWeight: 'bold', marginTop: '4px' }}>
                    {countermeasureData.requiredEquipment || 'N/A'}
                  </div>
                </div>

                {/* Operational notes */}
                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>OPERATIONAL BRIEFING & DOCTRINE</span>
                  <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.85rem', marginTop: '6px', lineHeight: '1.4' }}>
                    {countermeasureData.operationalNotes}
                  </p>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--alert-color)' }}>
                NO COUNTERMEASURE DATA AVAILABLE FOR THIS EMITTER.
              </div>
            )}
          </div>
        </div>
      )}
      
      {/* Waveform spin helper */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default EmitterClassifier;
