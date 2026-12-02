package com.example.payment_service.controller;

import com.example.payment_service.dto.PaymentRequest;
import com.example.payment_service.entity.Payment;
import com.example.payment_service.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/payments")
public class PaymentController {

    @Autowired
    private PaymentRepository paymentRepository;

    @PostMapping("/process")
    public ResponseEntity<?> processPayment(@RequestBody PaymentRequest request) {
        // 1. Generate Simulated Transaction ID
        String txnId = "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        // 2. Map DTO to your existing Payment Entity
        Payment payment = new Payment();
        payment.setOrderId(request.getOrderId());
        payment.setAmount(request.getAmount()); // Stores the discounted amount
        payment.setTransactionId(txnId);
        payment.setPaymentStatus("SUCCESS");
        payment.setPaymentDate(LocalDateTime.now());

        // 3. Save to the 'payments' table
        paymentRepository.save(payment);

        // 4. Return response to React CartSidebar
        return ResponseEntity.ok(Map.of(
                "transactionId", txnId,
                "status", "SUCCESS"
        ));
    }
}