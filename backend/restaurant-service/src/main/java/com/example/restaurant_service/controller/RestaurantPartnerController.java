package com.example.restaurant_service.controller;

import com.example.restaurant_service.entity.MenuItem;
import com.example.restaurant_service.entity.Offer;
import com.example.restaurant_service.entity.Restaurant;
import com.example.restaurant_service.repository.MenuItemRepository;
import com.example.restaurant_service.repository.OfferRepository;
import com.example.restaurant_service.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/restaurant-partner")
public class RestaurantPartnerController {

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private OfferRepository offerRepository;

    @PostMapping("/onboard")
    public ResponseEntity<Restaurant> onboardRestaurant(@RequestBody Restaurant restaurant, @RequestHeader("X-User-Email") String email) {
        restaurant.setOwnerEmail(email);
        return ResponseEntity.ok(restaurantRepository.save(restaurant));
    }

    @PostMapping("/add-offer/{restaurantId}")
    public ResponseEntity<Offer> addOffer(@PathVariable Long restaurantId, @RequestBody Offer offer) {
        return restaurantRepository.findById(restaurantId).map(restaurant -> {
            offer.setRestaurant(restaurant);
            return ResponseEntity.ok(offerRepository.save(offer));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/add-item/{restaurantId}")
    public ResponseEntity<?> addItem(
            @PathVariable Long restaurantId,
            @RequestBody MenuItem item,
            @RequestHeader("X-User-Email") String loggedInUserEmail) {

        // 1. Find the restaurant
        return restaurantRepository.findById(restaurantId)
                .map(restaurant -> {
                    // 2. Ownership Check: Compare the email from the Gateway header with the DB owner
                    if (!restaurant.getOwnerEmail().equals(loggedInUserEmail)) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body("Error: You are not authorized to modify this restaurant.");
                    }

                    // 3. Link the item to the restaurant and save
                    item.setRestaurant(restaurant);
                    menuItemRepository.save(item);
                    return ResponseEntity.ok("Item added successfully to " + restaurant.getName());
                })
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND).body("Restaurant not found"));
    }
}