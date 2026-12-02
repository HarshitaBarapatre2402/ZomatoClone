package com.example.restaurant_service.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "order-service")
public interface OrderClient {
    @GetMapping("/orders/verify")
    boolean hasUserOrderedFromRestaurant(
            @RequestParam("email") String email,
            @RequestParam("restaurantId") Long restaurantId
    );
}
