package com.zomato.auth.controller;
import com.zomato.auth.entity.DeliveryDriver;
import com.zomato.auth.repository.DriverRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin/drivers")
@RequiredArgsConstructor
public class AdminDriverController {

    private final DriverRepository driverRepository;

    @GetMapping("/all")
    public ResponseEntity<List<DeliveryDriver>> getAllDrivers() {
        return ResponseEntity.ok(driverRepository.findAll());
    }

    @PutMapping("/{id}/verify")
    public ResponseEntity<DeliveryDriver> verifyDriver(@PathVariable UUID id) {
        return driverRepository.findById(id).map(driver -> {
            driver.setVerified(!driver.isVerified());
            return ResponseEntity.ok(driverRepository.save(driver));
        }).orElse(ResponseEntity.notFound().build());
    }
}