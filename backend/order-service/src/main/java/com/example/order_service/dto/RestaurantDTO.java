package com.example.order_service.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class RestaurantDTO {
    private Long id;
    private String name;
    private String cuisineType;
    private String address;
    private Double rating;
}