package com.example.demo.repository;

import com.example.demo.entity.Radar;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RadarRepository extends JpaRepository<Radar, Long> {
    List<Radar> findByCountryIgnoreCase(String country);

    @Query("SELECT DISTINCT r.country FROM Radar r ORDER BY r.country ASC")
    List<String> findDistinctCountries();
}
