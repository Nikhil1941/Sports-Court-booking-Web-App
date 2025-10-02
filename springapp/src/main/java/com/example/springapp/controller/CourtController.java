package com.example.springapp.controller;

import com.example.springapp.model.Court;
import com.example.springapp.service.CourtService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
@RestController
@RequestMapping("/api/courts")
public class CourtController {

    @Autowired
    private CourtService courtService;

    // ✅ Get all courts
    @GetMapping
    public List<Court> getAllCourts() {
        return courtService.getAllCourts();
    }

    // ✅ Get court by ID
    @GetMapping("/{id}")
    public ResponseEntity<Court> getCourtById(@PathVariable Long id) {
        return courtService.getCourtById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ✅ Create new court
    @PostMapping
    public Court createCourt(@RequestBody Court court) {
        return courtService.createCourt(court);
    }

    // ✅ Update court
    @PutMapping("/{id}")
    public Court updateCourt(@PathVariable Long id, @RequestBody Court court) {
        return courtService.updateCourt(id, court);
    }

    // ✅ Delete court
    @DeleteMapping("/{id}")
    public void deleteCourt(@PathVariable Long id) {
        courtService.deleteCourt(id);
    }

    // ✅ Get courts by location
    @GetMapping("/location/{location}")
    public List<Court> getCourtsByLocation(@PathVariable String location) {
        return courtService.getCourtsByLocation(location);
    }

    // ✅ Get courts by type
    @GetMapping("/type/{type}")
    public List<Court> getCourtsByType(@PathVariable String type) {
        return courtService.getCourtsByType(type);
    }

    // ✅ Get courts by name
    @GetMapping("/name/{courtName}")
    public List<Court> getCourtsByName(@PathVariable String courtName) {
        return courtService.getCourtsByName(courtName);
    }

    // ✅ Toggle availability (on/off)
    @PatchMapping("/{id}/toggle-availability")
    public Court toggleCourtAvailability(@PathVariable Long id) {
        return courtService.toggleAvailability(id);
    }
}
