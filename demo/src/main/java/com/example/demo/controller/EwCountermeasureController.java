package com.example.demo.controller;

import com.example.demo.entity.EwCountermeasure;
import com.example.demo.repository.EwCountermeasureRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/ew")
@CrossOrigin(origins = "http://localhost:5173")
public class EwCountermeasureController {

    private final EwCountermeasureRepository ewCountermeasureRepository;

    public EwCountermeasureController(EwCountermeasureRepository ewCountermeasureRepository) {
        this.ewCountermeasureRepository = ewCountermeasureRepository;
    }

    @GetMapping("/recommend")
    public ResponseEntity<?> getRecommendation(@RequestParam String radarName) {
        Optional<EwCountermeasure> countermeasure = ewCountermeasureRepository.findByRadarNameIgnoreCase(radarName);
        if (countermeasure.isPresent()) {
            return ResponseEntity.ok(countermeasure.get());
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping
    public ResponseEntity<?> getAllCountermeasures() {
        return ResponseEntity.ok(ewCountermeasureRepository.findAll());
    }
}
