TRUNCATE TABLE radars RESTART IDENTITY CASCADE;

-- Pakistan Radars (with approximate deployment coordinates)
INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('AN/TPS-77', 'Pakistan', '3D Air Surveillance', 'L-Band', '1215-1400 MHz', '470', '5-12', 'Ground Mobile', 'Open-source specification', 33.6844, 73.0479, 'ACTIVE', 'HIGH', 30000, 50, 2.4, 6.0, 1000, 'PULSE_DOPPLER');

INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('JY-27A', 'Pakistan/China', 'Anti-Stealth Early Warning', 'VHF', '150-300 MHz (est.)', '500', '~6', 'Ground Mobile', 'Approximate open-source values', 31.5204, 74.3587, 'ACTIVE', 'HIGH', 40000, 100, 6.0, 50.0, 3000, 'PULSED');

INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('YLC-8E', 'Pakistan/China', 'Anti-Stealth Surveillance', 'UHF', '300-1000 MHz (est.)', '450-500', '~6', 'Ground Mobile', 'Approximate open-source values', 25.3960, 68.3578, 'ACTIVE', 'HIGH', 35000, 80, 4.5, 30.0, 2500, 'PULSED');

INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('Saab Erieye', 'Pakistan', 'AEW&C', 'S-Band', '2-4 GHz', '450', 'Electronic Scan', 'Airborne', 'Mounted on Saab 2000', 33.5651, 72.3077, 'ACTIVE', 'HIGH', 30000, 0, 3.0, 10.0, 500, 'PULSE_DOPPLER');

INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('IBIS-150', 'Pakistan', '3D Surveillance', 'S-Band', '2-4 GHz (est.)', '250', '~6', 'Ground Mobile', 'Indigenous radar', 30.3753, 69.3451, 'ACTIVE', 'MEDIUM', 25000, 50, 3.2, 8.0, 800, 'PULSED');

-- China Radars (approximate coordinates within China)
INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('JY-26', 'China', 'Anti-Stealth Radar', 'UHF', '300-1000 MHz (est.)', '500', '~6', 'Ground Mobile', 'Approximate open-source values', 39.9042, 116.4074, 'ACTIVE', 'HIGH', 40000, 100, 5.5, 40.0, 2800, 'PULSED');

INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('JY-11B', 'China', 'Tactical Surveillance', 'L-Band', '1-2 GHz (est.)', '260', '~6', 'Ground Mobile', 'Approximate open-source values', 31.2304, 121.4737, 'ACTIVE', 'MEDIUM', 20000, 30, 2.8, 5.0, 900, 'PULSE_DOPPLER');

INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('YLC-2V', 'China', 'Long Range Surveillance', 'S-Band', '2-4 GHz (est.)', '450', '~6', 'Ground Mobile', 'Approximate open-source values', 34.2618, 108.9427, 'ACTIVE', 'HIGH', 30000, 50, 3.5, 12.0, 1200, 'PULSED');

INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('KLJ-7A', 'Pakistan/China', 'Fighter AESA Radar', 'X-Band', '8-12 GHz', '170', 'Electronic Scan', 'JF-17 Block III', 'Airborne radar', 31.9522, 70.6308, 'ACTIVE', 'MEDIUM', 18000, 0, 1.5, 2.0, 200, 'PULSE_DOPPLER');

INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('KLJ-10', 'China', 'Fighter AESA Radar', 'X-Band', '8-12 GHz', 'Classified', 'Electronic Scan', 'J-10C', 'Airborne radar', 30.5728, 104.0668, 'ACTIVE', 'HIGH', 20000, 0, 1.2, 1.5, 150, 'PULSE_DOPPLER');

INSERT INTO radars (radar_name, country, type, frequency_band, approx_frequency_range, detection_range_km, scan_rate_rpm, platform, notes, latitude, longitude, operational_status, threat_level, max_altitude, min_altitude, beam_width, pulse_width, pri, signal_type) VALUES
('Type 1475', 'China', 'Fighter AESA Radar', 'X-Band', '8-12 GHz', 'Classified', 'Electronic Scan', 'J-20', 'Airborne radar', 36.0611, 103.8343, 'ACTIVE', 'HIGH', 25000, 0, 1.0, 1.0, 100, 'PULSE_DOPPLER');

TRUNCATE TABLE ew_countermeasures RESTART IDENTITY CASCADE;

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('AN/TPS-77', 'Spot Noise / Sweep Jamming', 'Range Gate Pull Off (RGPO)', 75, 'AN/ALQ-131 Jamming Pod', 'Dual-polarized pulses require cross-eye jamming configurations. Spot noise jamming is highly effective on target frequency band.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('JY-27A', 'High-Power Barrage Noise Jamming', 'Active decoys (MALD)', 65, 'Ground-based High-Power VHF Jammer', 'Very low VHF frequency radar. Standard pod-based aircraft jammers cannot target VHF. Requires high power standoff jammers or active decoys to overwhelm.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('YLC-8E', 'Spot Noise / Broad Band Jamming', 'Multi-static deception / DRFM Range Deception', 70, 'AN/ALQ-99 Tactical Jamming System', 'Anti-stealth UHF radar. High peak power. Spot jamming on detected operating frequencies is highly effective.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('Saab Erieye', 'Coherent DRFM Noise / Angle Deception', 'DRFM False Target Generation (RGPO + VGPO)', 85, 'ALQ-211 Integrated EW Suite', 'Airborne radar with highly sensitive electronic scanning. Requires coherent DRFM deception to generate false target signatures.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('IBIS-150', 'Spot Noise Jamming', 'Range and Velocity Gate Pull Off (RGPO/VGPO)', 80, 'ALQ-184 Jamming Pod', 'Solid-state transmitter makes it vulnerable to target frequency spot noise.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('JY-26', 'High-Power Barrage Jamming', 'Chaff Corridor deployment', 68, 'Stand-off Jammer Suite', 'Anti-stealth UHF radar. Deploy chaff corridors to obscure targets.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('JY-11B', 'Spot Noise Jamming', 'Range Gate Pull Off (RGPO)', 82, 'AN/ALQ-131 Jamming Pod', 'Highly mobile radar; scan-rate matching is critical for deception.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('YLC-2V', 'Coherent DRFM Jamming', 'Range Gate Pull Off (RGPO)', 78, 'AN/ALQ-184 Jamming Pod', 'Employs frequency hopping. Dynamic tracking jammers are required to maintain spot-noise locking.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('KLJ-7A', 'High-Power Coherent DRFM', 'Cross-Eye Jamming & Angle Deception', 90, 'ALQ-211 or ALQ-218 EW Suite', 'Advanced AESA radar. Extremely narrow beam width. Angle gate deception is highly recommended.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('KLJ-10', 'DRFM Coherent Range Deception', 'Velocity Gate Pull Off (VGPO)', 88, 'Internal Jamming Suite', 'High threat level fighter radar. Coherent counter-AESA modes required.');

INSERT INTO ew_countermeasures (radar_name, jamming_technique, deception_method, effectiveness_rating, required_equipment, operational_notes) VALUES
('Type 1475', 'Advanced DRFM Digital Noise', 'Coherent DRFM Deception (RGPO + VGPO)', 85, 'Advanced Airborne Jamming Pod', 'Stealth fighter radar. Threat level extremely high. Deploy combination of active jammer and chaff.');

