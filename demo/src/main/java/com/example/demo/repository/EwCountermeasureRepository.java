package com.example.demo.repository;

import com.example.demo.entity.EwCountermeasure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EwCountermeasureRepository extends JpaRepository<EwCountermeasure, Long> {
    Optional<EwCountermeasure> findByRadarNameIgnoreCase(String radarName);
}
