package com.example.demo.controller;

import com.example.demo.entity.Radar;
import com.example.demo.repository.RadarRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/radars")
@CrossOrigin(origins = "http://localhost:5173")
public class RadarController {

    private final RadarRepository radarRepository;

    public RadarController(RadarRepository radarRepository) {
        this.radarRepository = radarRepository;
    }

    @GetMapping("/countries")
    public ResponseEntity<List<String>> getCountries() {
        return ResponseEntity.ok(radarRepository.findDistinctCountries());
    }

    @GetMapping
    public ResponseEntity<List<Radar>> getRadarsByCountry(@RequestParam(required = false) String country) {
        if (country != null && !country.isEmpty()) {
            return ResponseEntity.ok(radarRepository.findByCountryIgnoreCase(country));
        }
        return ResponseEntity.ok(radarRepository.findAll());
    }
}
