package com.example.order_service.entity;

import com.example.order_service.dto.OrderRequest;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "orders")
@Data
@NoArgsConstructor // Required by JPA
@AllArgsConstructor
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String userId; // Stores the Email from the Gateway
    private Long restaurantId;
    private String restaurantName;
    private Double totalAmount;
    private String orderStatus;
    private LocalDateTime createdAt;

    private String appliedCoupon; // e.g., "SAVE50"
    private Double discountAmount; // e.g., 100.0
    private Double finalAmount; // Total after discount

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference // The "Parent" side - Jackson WILL serialize this
    private List<OrderItem> items;

}

