package com.zomato.auth.entity;

import jakarta.persistence.*;
import lombok.*;
import java.util.UUID;

@Entity
@Table(name = "delivery_drivers")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class DeliveryDriver {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String phoneNumber;

    private String vehicleType; // e.g., "BIKE", "CYCLE"
    private String licenseNumber;

    private boolean verified = false; // Admin must approve them
    private boolean available = true;  // Active on the road status
}
