package com.example.payment_service.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long orderId;
    private String transactionId; // Simulated from a Gateway
    private String paymentStatus; // SUCCESS, FAILED, PENDING
    private Double amount;
    private LocalDateTime paymentDate;
}
