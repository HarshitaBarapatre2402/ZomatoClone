package com.example.order_service.service;

import com.example.order_service.client.DeliveryClient;
import com.example.order_service.client.RestaurantClient;
import com.example.order_service.dto.DeliveryRequest;
import com.example.order_service.dto.OrderRequest;
import com.example.order_service.entity.Order;
import com.example.order_service.entity.OrderItem;
import com.example.order_service.repository.OrderRepository;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private RestaurantClient restaurantClient;

    @Autowired
    private EmailService emailService;

    @Autowired
    private DeliveryClient deliveryClient;

    @Autowired
    private org.springframework.messaging.simp.SimpMessagingTemplate messagingTemplate;

    @CircuitBreaker(name = "restaurantService", fallbackMethod = "handleRestaurantFailure")
    @Transactional
    public Order placeOrder(OrderRequest request, String userEmail) {
        Order order = new Order();
        order.setUserId(userEmail.toLowerCase());
        order.setRestaurantId(request.getRestaurantId());

        // 1. Fetch Restaurant Details
        var restaurant = restaurantClient.getRestaurantById(request.getRestaurantId());
        if (restaurant == null) throw new RuntimeException("Restaurant not found!");
        order.setRestaurantName(restaurant.getName());

        // 2. Calculate Total Locally
        double calculatedSubtotal = 0.0;
        if (request.getItems() != null && !request.getItems().isEmpty()) {
            List<OrderItem> entityItems = new ArrayList<>();
            for (var itemDto : request.getItems()) {
                OrderItem entityItem = new OrderItem();
                entityItem.setItemName(itemDto.getItemName());
                entityItem.setPrice(itemDto.getPrice());
                entityItem.setQuantity(itemDto.getQuantity());
                entityItem.setOrder(order);

                calculatedSubtotal += (itemDto.getPrice() * itemDto.getQuantity());
                entityItems.add(entityItem);
            }
            order.setItems(entityItems);
        }

        // 3. Totals and Status
        double discount = (calculatedSubtotal * request.getDiscountPercentage()) / 100.0;
        if (discount > 500) discount = 500;

        order.setTotalAmount(calculatedSubtotal);
        order.setDiscountAmount(discount);
        order.setFinalAmount(calculatedSubtotal - discount);
        order.setOrderStatus("PENDING");
        order.setCreatedAt(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);

        try {
            DeliveryRequest deliveryReq = new DeliveryRequest();
            deliveryReq.setOrderId(savedOrder.getId());
            deliveryReq.setRestaurantId(savedOrder.getRestaurantId());

            // Day 38 Fix: Use the address from the request instead of a placeholder
            deliveryReq.setAddress(request.getAddress() != null ? request.getAddress() : "Khapa, Nagpur");

            // Day 38 Fix: Pass the final price so it shows on the tracking page
            deliveryReq.setTotalAmount(savedOrder.getFinalAmount());

            deliveryClient.initiateDelivery(deliveryReq);
            System.out.println("Success: Delivery Service notified for Order #" + savedOrder.getId() + " with Amount ₹" + savedOrder.getFinalAmount());
        } catch (Exception e) {
            System.err.println("WARNING: Delivery Service notification failed: " + e.getMessage());
        }

        try {
            emailService.sendOrderConfirmation(savedOrder);
        } catch (Exception e) {
            System.err.println("Email failed: " + e.getMessage());
        }

        return savedOrder;
    }

    // Circuit Breaker Fallback
    public Order handleRestaurantFailure(OrderRequest request, String userEmail, Throwable t) {
        System.err.println("Circuit Breaker: Restaurant Service unreachable.");
        throw new RuntimeException("The Restaurant Service is currently busy. Please try again in 1 minute.");
    }

    @Transactional
    public void updateOrderStatus(Long id, String status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));

        order.setOrderStatus(status);
        orderRepository.save(order);

        // Real-time Push Notification
        String destination = "/topic/orders/" + order.getUserId();
        messagingTemplate.convertAndSend(destination, order);
        System.out.println("Real-time update [" + status + "] sent to: " + destination);
    }

    public List<Order> getOrdersByUserId(String userId) {
        List<Order> orders = orderRepository.findByUserIdOrderByCreatedAtDesc(userId.toLowerCase());
        return (orders != null) ? orders : new ArrayList<>();
    }

    public boolean checkOrderExists(String email, Long restaurantId) {
        if (email == null || restaurantId == null) return false;
        return orderRepository.existsByUserIdAndRestaurantId(email.trim().toLowerCase(), restaurantId);
    }
}