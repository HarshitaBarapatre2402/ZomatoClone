package com.example.restaurant_service.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonBackReference;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Offer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String offerCode; // e.g., "WELCOME50"
    private String description; // e.g., "50% off up to ₹100"
    private Integer discountPercentage; // e.g., 50
    private Double maxDiscount; // e.g., 100.0
    private boolean isActive = true;

    @ManyToOne
    @JoinColumn(name = "restaurant_id")
    @JsonBackReference("restaurant-offers")
    private Restaurant restaurant;
}
