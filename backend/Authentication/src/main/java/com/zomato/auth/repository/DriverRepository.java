package com.zomato.auth.repository;

import com.zomato.auth.entity.DeliveryDriver;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface DriverRepository extends JpaRepository<DeliveryDriver, UUID> {
    // Inherits all core CRUD methods automatically
}
