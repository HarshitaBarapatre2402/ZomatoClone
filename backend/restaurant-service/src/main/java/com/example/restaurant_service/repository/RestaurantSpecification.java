package com.example.restaurant_service.repository;
import com.example.restaurant_service.entity.Restaurant;
import org.springframework.data.jpa.domain.Specification;

public class RestaurantSpecification {

    public static Specification<Restaurant> hasCuisine(String cuisine) {
        return (root, query, cb) -> cuisine == null ? null : cb.equal(root.get("cuisineType"), cuisine);
    }

    public static Specification<Restaurant> hasMinRating(Double rating) {
        return (root, query, cb) -> rating == null ? null : cb.greaterThanOrEqualTo(root.get("averageRating"), rating);
    }

    public static Specification<Restaurant> searchByNameOrFood(String term) {
        return (root, query, cb) -> {
            if (term == null || term.isEmpty()) return null;

            // Use distinct to prevent the same restaurant from appearing multiple times
            // if it has multiple matching food items.
            query.distinct(true);

            String pattern = "%" + term.toLowerCase() + "%";

            // 1. Predicate for Restaurant Name
            var restaurantName = cb.like(cb.lower(root.get("name")), pattern);

            // 2. Predicate for Menu Item Names
            // "menuItems" must match the name of the List/Set in your Restaurant entity
            var menuJoin = root.join("menuItems");
            var itemName = cb.like(cb.lower(menuJoin.get("name")), pattern);

            // Combine using OR logic
            return cb.or(restaurantName, itemName);
        };
    }
}
