package com.example.order_service.client;

import com.example.order_service.dto.DeliveryRequest;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@FeignClient(name = "DELIVERY-SERVICE")
public interface DeliveryClient {
    @PostMapping("/delivery/request")
    void initiateDelivery(@RequestBody DeliveryRequest request);
}
