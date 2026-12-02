package com.example.restaurant_service.repository;

import com.example.restaurant_service.entity.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    // This helper method allows the restaurant owner to see only their items
    List<MenuItem> findByRestaurantId(Long restaurantId);
}
