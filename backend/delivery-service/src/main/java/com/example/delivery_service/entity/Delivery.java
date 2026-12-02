package com.example.delivery_service.entity;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "deliveries")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Delivery {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "order_id",unique = true)
    private Long orderId;

    @Column(name = "restaurant_id")
    private Long restaurantId;

    @Column(name = "delivery_partner_name")
    private String deliveryPartnerName;

    @Column(name = "delivery_partner_phone")
    private String deliveryPartnerPhone;

    @Column(name = "delivery_status")
    private String deliveryStatus;

    @Column(name = "estimated_delivery_time")
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime estimatedDeliveryTime;

    @Column(name = "customer_address")
    private String customerAddress;

    @Column(name = "is_online")
    private Boolean isOnline = true;

    @Column(name = "current_vehicle")
    private String vehicleType;
}