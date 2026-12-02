package com.example.demo.entity;

import jakarta.persistence.*;

@Entity
@Table(name="ew_countermeasures")
public class EwCountermeasure {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String radarName;

    @Column
    private String jammingTechnique; // Noise, Barrage, Spot, DRFM, Deceptive

    @Column
    private String deceptionMethod; // RGPO (Range Gate Pull Off), VGPO (Velocity Gate Pull Off), Chaff

    @Column
    private Integer effectivenessRating; // Percentage 0-100

    @Column
    private String requiredEquipment; // ALQ-211, AN/ALQ-131, Chaff dispenser

    @Column(columnDefinition = "TEXT")
    private String operationalNotes;

    public EwCountermeasure() {}

    public EwCountermeasure(String radarName, String jammingTechnique, String deceptionMethod,
                            Integer effectivenessRating, String requiredEquipment, String operationalNotes) {
        this.radarName = radarName;
        this.jammingTechnique = jammingTechnique;
        this.deceptionMethod = deceptionMethod;
        this.effectivenessRating = effectivenessRating;
        this.requiredEquipment = requiredEquipment;
        this.operationalNotes = operationalNotes;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getRadarName() { return radarName; }
    public void setRadarName(String radarName) { this.radarName = radarName; }
    public String getJammingTechnique() { return jammingTechnique; }
    public void setJammingTechnique(String jammingTechnique) { this.jammingTechnique = jammingTechnique; }
    public String getDeceptionMethod() { return deceptionMethod; }
    public void setDeceptionMethod(String deceptionMethod) { this.deceptionMethod = deceptionMethod; }
    public Integer getEffectivenessRating() { return effectivenessRating; }
    public void setEffectivenessRating(Integer effectivenessRating) { this.effectivenessRating = effectivenessRating; }
    public String getRequiredEquipment() { return requiredEquipment; }
    public void setRequiredEquipment(String requiredEquipment) { this.requiredEquipment = requiredEquipment; }
    public String getOperationalNotes() { return operationalNotes; }
    public void setOperationalNotes(String operationalNotes) { this.operationalNotes = operationalNotes; }
}
