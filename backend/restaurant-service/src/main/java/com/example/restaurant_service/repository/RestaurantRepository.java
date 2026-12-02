package com.example.restaurant_service.repository;

import com.example.restaurant_service.entity.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor; // IMPORT THIS
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RestaurantRepository extends JpaRepository<Restaurant, Long>, JpaSpecificationExecutor<Restaurant> {

    // JpaSpecificationExecutor provides the findAll(Specification) method we need
    Optional<Restaurant> findByOwnerEmail(String ownerEmail);

    List<Restaurant> findByVerifiedFalse();
}