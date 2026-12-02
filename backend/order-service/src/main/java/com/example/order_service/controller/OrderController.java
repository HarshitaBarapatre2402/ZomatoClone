package com.example.order_service.controller;

import com.example.order_service.dto.OrderRequest;
import com.example.order_service.entity.Order;
import com.example.order_service.service.OrderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping("/place")
    public ResponseEntity<?> createOrder(
            @RequestBody OrderRequest request,
            @RequestHeader(value = "X-User-Email") String userEmail) {

        if (userEmail == null || userEmail.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("User identity missing. Please log in through the Gateway.");
        }

        Order placedOrder = orderService.placeOrder(request, userEmail);
        return ResponseEntity.status(HttpStatus.CREATED).body(placedOrder);
    }

    @GetMapping("/my-orders")
    public ResponseEntity<?> getMyOrders(
            @RequestHeader(value = "X-User-Email") String userEmail) {

        if (userEmail == null || userEmail.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("User not identified.");
        }
        return ResponseEntity.ok(orderService.getOrdersByUserId(userEmail));
    }

    /**
     * Day 39 FIX: The Sync Endpoint
     * This MUST match the path being called by the Delivery Service OrderClient.
     * Path: /orders/status/update/{orderId}
     */
    @PutMapping("/status/update/{orderId}")
    public ResponseEntity<Void> syncOrderStatus(
            @PathVariable Long orderId,
            @RequestParam String status) {

        System.out.println("Syncing Order #" + orderId + " to status: " + status);
        orderService.updateOrderStatus(orderId, status);
        return ResponseEntity.ok().build();
    }


    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Order>> getUserOrders(@PathVariable String userId) {
        return ResponseEntity.ok(orderService.getOrdersByUserId(userId));
    }

    @GetMapping("/verify")
    public boolean verifyOrder(@RequestParam("email") String email,
                               @RequestParam("restaurantId") Long restaurantId) {
        return orderService.checkOrderExists(email, restaurantId);
    }
}