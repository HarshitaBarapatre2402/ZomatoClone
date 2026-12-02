package com.example.restaurant_service.repository;

import com.example.restaurant_service.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    // This allows us to find all reviews for a specific restaurant if needed
    List<Review> findByRestaurantId(Long restaurantId);
}
