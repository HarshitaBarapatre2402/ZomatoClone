package com.example.restaurant_service.service;


import com.example.restaurant_service.entity.Restaurant;
import com.example.restaurant_service.repository.RestaurantRepository;
import com.example.restaurant_service.repository.RestaurantSpecification;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RestaurantService {

    private final RestaurantRepository restaurantRepo;

    public Restaurant saveRestaurant(Restaurant restaurant) {
        // Ensure menu items are linked back to the restaurant for JPA
        if (restaurant.getMenuItems() != null) {
            restaurant.getMenuItems().forEach(item -> item.setRestaurant(restaurant));
        }
        return restaurantRepo.save(restaurant);
    }

    public List<Restaurant> getAllRestaurants() {
        return restaurantRepo.findAll();
    }

    public Restaurant getRestaurantById(Long id) {
        return restaurantRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Restaurant not found with id: " + id));
    }
    public List<Restaurant> getFilteredRestaurants(String cuisine, Double minRating, String search) {
        // Start with an empty specification (matches everything)
        Specification<Restaurant> spec = Specification.where(null);

        if (cuisine != null && !cuisine.isEmpty()) {
            spec = spec.and(RestaurantSpecification.hasCuisine(cuisine));
        }

        if (minRating != null) {
            spec = spec.and(RestaurantSpecification.hasMinRating(minRating));
        }

        if (search != null && !search.isEmpty()) {
            spec = spec.and(RestaurantSpecification.searchByNameOrFood(search));
        }

        // This works because your repository now extends JpaSpecificationExecutor
        return restaurantRepo.findAll(spec);
    }
}
