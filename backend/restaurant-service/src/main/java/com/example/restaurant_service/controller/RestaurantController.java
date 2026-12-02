package com.example.restaurant_service.controller;


import com.example.restaurant_service.entity.Restaurant;
import com.example.restaurant_service.repository.RestaurantRepository;
import com.example.restaurant_service.service.FileStorageService;
import com.example.restaurant_service.service.RestaurantService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;


@RestController
@RequestMapping("/restaurants")
@RequiredArgsConstructor
public class RestaurantController {

    @Autowired
    private final RestaurantService service;

    @Autowired
    private final RestaurantRepository restaurantRepository;

    @Autowired
    private FileStorageService fileStorageService;

    @PostMapping("/{id}/upload-image")
    public ResponseEntity<String> uploadImage(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        String filename = fileStorageService.save(file);

        return restaurantRepository.findById(id).map(restaurant -> {
            restaurant.setImageUrl("/uploads/" + filename); // Store the path
            restaurantRepository.save(restaurant);
            return ResponseEntity.ok("Image uploaded successfully: " + filename);
        }).orElse(ResponseEntity.notFound().build());
    }
    @PutMapping("/{id}/toggle-status")
    public ResponseEntity<Restaurant> toggleStatus(@PathVariable Long id) {
        return restaurantRepository.findById(id).map(restaurant -> {
            // Flip the 'active' boolean value
            restaurant.setActive(!restaurant.isActive());
            Restaurant updated = restaurantRepository.save(restaurant);
            return ResponseEntity.ok(updated);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public Restaurant addRestaurant(@RequestBody Restaurant restaurant) {
        return service.saveRestaurant(restaurant);
    }

    // UPDATED FOR DAY 28: Dynamic Filtering
    @GetMapping
    public List<Restaurant> getAll(
            @RequestParam(required = false) String cuisine,
            @RequestParam(required = false) Double minRating,
            @RequestParam(required = false) String search
    ) {
        // If no parameters are provided, it still returns all restaurants
        return service.getFilteredRestaurants(cuisine, minRating, search);
    }

    @GetMapping("/{id}")
    public Restaurant getById(@PathVariable Long id) {
        return service.getRestaurantById(id);
    }

    @GetMapping("/owner/{email}")
    public ResponseEntity<Restaurant> getRestaurantByOwner(@PathVariable String email) {
        return restaurantRepository.findByOwnerEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
