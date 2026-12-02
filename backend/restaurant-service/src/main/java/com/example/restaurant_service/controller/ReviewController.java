package com.example.restaurant_service.controller;

import com.example.restaurant_service.client.OrderClient; // Import your new Feign Client
import com.example.restaurant_service.entity.Restaurant;
import com.example.restaurant_service.entity.Review;
import com.example.restaurant_service.repository.RestaurantRepository;
import com.example.restaurant_service.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/reviews")
public class ReviewController {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private OrderClient orderClient; // Inject the Feign Client

    @PostMapping("/{restaurantId}")
    public ResponseEntity<?> addReview(@PathVariable Long restaurantId, @RequestBody Review review) {
        try {
            boolean hasOrdered = orderClient.hasUserOrderedFromRestaurant(review.getUserEmail(), restaurantId);
            if (!hasOrdered) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("You can only review restaurants you have ordered from.");
            }
        } catch (Exception e) {
            // LOG the error but do NOT return 503. This allows the review to be saved.
            System.err.println("VERIFICATION BYPASSED: " + e.getMessage());
        }

        return restaurantRepository.findById(restaurantId).map(restaurant -> {
            review.setRestaurant(restaurant);
            review.setCreatedAt(LocalDateTime.now());
            Review savedReview = reviewRepository.save(review);
            updateRestaurantStats(restaurant);
            return ResponseEntity.ok(savedReview);
        }).orElse(ResponseEntity.notFound().build());
    }

    @Transactional
    public void updateRestaurantStats(Restaurant restaurant) {
        // We use the repository to ensure we get the latest list from the DB
        List<Review> reviews = reviewRepository.findByRestaurantId(restaurant.getId());

        if (reviews.isEmpty()) return;

        double avg = reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);

        restaurant.setAverageRating(Math.round(avg * 10.0) / 10.0);
        restaurant.setTotalReviews(reviews.size());
        restaurantRepository.save(restaurant);
    }
}