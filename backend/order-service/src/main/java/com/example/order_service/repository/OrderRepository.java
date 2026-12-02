package com.example.order_service.repository;

import com.example.order_service.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;


@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    // This MUST match the field names in your Order entity (userId and restaurantId)
    boolean existsByUserIdAndRestaurantId(String userId, Long restaurantId);

    List<Order> findByUserId(String userId);
    // Add this to your repository
    List<Order> findByUserIdOrderByCreatedAtDesc(String userId);
}
