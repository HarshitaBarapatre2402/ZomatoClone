package com.example.delivery_service.controller;

import com.example.delivery_service.client.OrderClient; // Import the Feign Client
import com.example.delivery_service.dto.DeliveryRequest;
import com.example.delivery_service.entity.Delivery;
import com.example.delivery_service.repository.DeliveryRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/delivery")
public class DeliveryController {

    @Autowired
    private DeliveryRepository repository;

    @Autowired
    private OrderClient orderClient; // Inject Feign Client to notify Order Service

    // 1. Restaurant creates request
    @PostMapping("/request")
    public ResponseEntity<Delivery> requestDelivery(@RequestBody DeliveryRequest request) {
        Delivery delivery = new Delivery();
        delivery.setOrderId(request.getOrderId());
        delivery.setRestaurantId(request.getRestaurantId());
        delivery.setCustomerAddress(request.getAddress());

        delivery.setDeliveryStatus("PENDING");
        delivery.setDeliveryPartnerName("Waiting for assignment...");
        delivery.setDeliveryPartnerPhone("N/A");

        return ResponseEntity.ok(repository.save(delivery));
    }

    // 2. Status Update (Handled by Restaurant OR Driver)
    @PutMapping("/status/update/{orderId}")
    @Transactional
    public ResponseEntity<Delivery> updateStatus(@PathVariable Long orderId, @RequestParam String newStatus) {
        List<Delivery> deliveries = repository.findByOrderId(orderId);
        if (deliveries.isEmpty()) return ResponseEntity.notFound().build();

        Delivery delivery = deliveries.get(deliveries.size() - 1);
        delivery.setDeliveryStatus(newStatus);
        Delivery savedDelivery = repository.save(delivery);

        // Day 38 logic: Sync the status back to Order Service for Customer Tracking
        try {
            orderClient.updateStatusInOrderService(orderId, newStatus);
            System.out.println("Sync: Order Service notified of status [" + newStatus + "] for Order #" + orderId);
        } catch (Exception e) {
            System.err.println("Non-critical Sync Error: Could not notify Order Service -> " + e.getMessage());
        }

        return ResponseEntity.ok(savedDelivery);
    }

    // 3. Driver Accepts Order
    @PutMapping("/accept/{deliveryId}")
    @Transactional
    public ResponseEntity<Delivery> acceptOrder(
            @PathVariable Long deliveryId,
            @RequestParam String driverName,
            @RequestParam String driverPhone) {

        return repository.findById(deliveryId).map(delivery -> {
            delivery.setDeliveryPartnerName(driverName);
            delivery.setDeliveryPartnerPhone(driverPhone);
            delivery.setDeliveryStatus("ASSIGNED");
            delivery.setEstimatedDeliveryTime(LocalDateTime.now().plusMinutes(30));
            Delivery savedDelivery = repository.save(delivery);

            // Day 38 logic: Notify Order Service that a driver is now ASSIGNED
            try {
                orderClient.updateStatusInOrderService(delivery.getOrderId(), "ASSIGNED");
            } catch (Exception e) {
                System.err.println("Order Service Sync Failed during Acceptance");
            }

            return ResponseEntity.ok(savedDelivery);
        }).orElse(ResponseEntity.notFound().build());
    }

    // --- Helper GET Methods ---

    @GetMapping("/available")
    public ResponseEntity<List<Delivery>> getAvailableOrders() {
        return ResponseEntity.ok(repository.findAll());
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<Delivery> getDeliveryByOrder(@PathVariable Long orderId) {
        List<Delivery> deliveries = repository.findByOrderId(orderId);
        if (deliveries.isEmpty()) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(deliveries.get(deliveries.size() - 1));
    }

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<Delivery>> getRestaurantOrders(@PathVariable Long restaurantId) {
        List<Delivery> orders = repository.findByRestaurantId(restaurantId);
        return ResponseEntity.ok(orders);
    }
}