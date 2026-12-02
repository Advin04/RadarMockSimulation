package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name="radars")
public class Radar {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String radarName;

    @Column(nullable = false)
    private String country;

    @Column
    private String type;

    @Column
    private String frequencyBand;

    @Column
    private String approxFrequencyRange;

    @Column
    private String detectionRangeKm;

    @Column
    private String scanRateRpm;

    @Column
    private String platform;

    @Column(columnDefinition = "TEXT")
    private String notes;

    // --- Phase 1.3: Enhanced Radar Schema (New Fields) ---

    @Column
    private Double latitude;

    @Column
    private Double longitude;

    @Column
    private String operationalStatus; // ACTIVE, INACTIVE, UNKNOWN

    @Column
    private String threatLevel; // HIGH, MEDIUM, LOW

    @Column
    private Double maxAltitude; // meters

    @Column
    private Double minAltitude; // meters

    @Column
    private Double beamWidth; // degrees

    @Column
    private Double pulseWidth; // microseconds

    @Column
    private Double pri; // Pulse Repetition Interval (microseconds)

    @Column
    private String signalType; // PULSED, CW, FMCW, PULSE_DOPPLER

    public Radar() {}

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getRadarName() { return radarName; }
    public void setRadarName(String radarName) { this.radarName = radarName; }
    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getFrequencyBand() { return frequencyBand; }
    public void setFrequencyBand(String frequencyBand) { this.frequencyBand = frequencyBand; }
    public String getApproxFrequencyRange() { return approxFrequencyRange; }
    public void setApproxFrequencyRange(String approxFrequencyRange) { this.approxFrequencyRange = approxFrequencyRange; }
    public String getDetectionRangeKm() { return detectionRangeKm; }
    public void setDetectionRangeKm(String detectionRangeKm) { this.detectionRangeKm = detectionRangeKm; }
    public String getScanRateRpm() { return scanRateRpm; }
    public void setScanRateRpm(String scanRateRpm) { this.scanRateRpm = scanRateRpm; }
    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    // New field getters/setters
    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }
    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }
    public String getOperationalStatus() { return operationalStatus; }
    public void setOperationalStatus(String operationalStatus) { this.operationalStatus = operationalStatus; }
    public String getThreatLevel() { return threatLevel; }
    public void setThreatLevel(String threatLevel) { this.threatLevel = threatLevel; }
    public Double getMaxAltitude() { return maxAltitude; }
    public void setMaxAltitude(Double maxAltitude) { this.maxAltitude = maxAltitude; }
    public Double getMinAltitude() { return minAltitude; }
    public void setMinAltitude(Double minAltitude) { this.minAltitude = minAltitude; }
    public Double getBeamWidth() { return beamWidth; }
    public void setBeamWidth(Double beamWidth) { this.beamWidth = beamWidth; }
    public Double getPulseWidth() { return pulseWidth; }
    public void setPulseWidth(Double pulseWidth) { this.pulseWidth = pulseWidth; }
    public Double getPri() { return pri; }
    public void setPri(Double pri) { this.pri = pri; }
    public String getSignalType() { return signalType; }
    public void setSignalType(String signalType) { this.signalType = signalType; }
}
