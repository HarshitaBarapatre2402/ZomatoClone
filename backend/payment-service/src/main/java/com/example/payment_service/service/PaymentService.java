package com.example.payment_service.service;

import com.example.payment_service.client.OrderClient;
import com.example.payment_service.entity.Payment;
import com.example.payment_service.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class PaymentService {
    @Autowired
    private PaymentRepository repository;

    @Autowired
    private OrderClient orderClient; // 1. Inject the Feign Client

    public Payment processPayment(Payment payment) {
        // Simulating the bank call
        payment.setTransactionId(UUID.randomUUID().toString());
        payment.setPaymentStatus("SUCCESS");
        payment.setPaymentDate(LocalDateTime.now());

        Payment savedPayment = repository.save(payment);

        // 2. TRIGGER THE CHAIN REACTION
        // This tells the Order-Service to flip the status in ITS database
        try {
            orderClient.updateOrderStatus(payment.getOrderId(), "CONFIRMED");
        } catch (Exception e) {
            System.out.println("Failed to update Order status: " + e.getMessage());
            // In a real startup, you'd use a Retry mechanism here
        }

        return savedPayment;
    }
}