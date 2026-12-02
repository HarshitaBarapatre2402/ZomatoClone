package com.example.order_service.client;

import com.example.order_service.dto.RestaurantDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

// This name MUST match the spring.application.name of your Restaurant Service
@FeignClient(name = "RESTAURANT-SERVICE")
public interface RestaurantClient {
    @GetMapping("/restaurants/{id}")
    RestaurantDTO getRestaurantById(@PathVariable Long id);
}
