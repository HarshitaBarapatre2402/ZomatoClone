package com.example.order_service.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class OrderRequest {
    private Long restaurantId;
    private String couponCode;
    private Integer discountPercentage;
    private List<OrderItemRequest> items;

    // Day 38 Fix: Catch the data sent from the Frontend
    private String address;
    private Double totalAmount;

    // You can keep this for safety, but we should prioritize the
    // totalAmount sent by the frontend (finalTotal).
    public Double calculateTotal() {
        if (totalAmount != null && totalAmount > 0) return totalAmount;

        if (items == null) return 0.0;
        double subtotal = items.stream()
                .mapToDouble(i -> (i.getPrice() != null ? i.getPrice() : 0.0) * i.getQuantity())
                .sum();
        return subtotal + 40.0 + (subtotal * 0.05);
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class OrderItemRequest {
        private String itemName;
        private Integer quantity;
        private Double price;
    }
}