package com.example.order_service.entity;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*; // Use wildcards to clean up imports
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity // CHANGE THIS from @Embeddable
@Table(name = "order_items") // Give it its own table
@Data
@NoArgsConstructor
@AllArgsConstructor
public class OrderItem {

    @Id // Entities MUST have an ID
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String itemName;
    private Integer quantity;
    private Double price;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    @JsonBackReference // The "Child" side - Jackson will IGNORE this to prevent loops
    private Order order;
}