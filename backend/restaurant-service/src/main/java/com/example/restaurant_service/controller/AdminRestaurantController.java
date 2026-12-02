package com.example.restaurant_service.controller;

import com.example.restaurant_service.entity.AuditLog;
import com.example.restaurant_service.entity.Restaurant;
import com.example.restaurant_service.repository.AuditLogRepository;
import com.example.restaurant_service.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/admin/restaurants")
// USE hasAuthority because your Enum/Database already includes "ROLE_"
//@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class AdminRestaurantController {

    @Autowired
    private RestaurantRepository repository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @PutMapping("/{id}/verify")
    public ResponseEntity<Restaurant> verifyRestaurant(@PathVariable Long id, @RequestHeader("X-User-Email") String adminEmail) {
        return repository.findById(id).map(res -> {
            res.setVerified(true);
            res.setActive(true);
            Restaurant saved = repository.save(res);

            AuditLog log = new AuditLog();
            log.setAdminEmail(adminEmail != null ? adminEmail : "UNKNOWN_ADMIN");
            log.setActionExecuted("APPROVED RESTAURANT: " + res.getName());
            log.setTimestamp(LocalDateTime.now());
            auditLogRepository.save(log);

            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    // Fetch endpoints for logs UI
    @GetMapping("/logs")
    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findByOrderByTimestampDesc();
    }

    @GetMapping("/all")
    public List<Restaurant> getAllRestaurants() {
        System.out.println("Current Authorities: " + SecurityContextHolder.getContext().getAuthentication().getAuthorities());
        return repository.findAll();
    }

    @GetMapping("/pending")
    public List<Restaurant> getPendingRestaurants() {
        return repository.findByVerifiedFalse();
    }

    @DeleteMapping("/{id}/reject")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<Void> rejectRestaurant(@PathVariable Long id) {
        return repository.findById(id).map(res -> {
            // Option 1: Hard delete the record
            repository.delete(res);

            // Option 2 (Safer): Mark as "Rejected" if you add a status field
            return ResponseEntity.noContent().<Void>build();
        }).orElse(ResponseEntity.notFound().build());
    }
}
