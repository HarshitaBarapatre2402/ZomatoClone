package com.example.delivery_service.client;


import com.example.delivery_service.config.FeignConfig; // Import your new config
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name = "ORDER-SERVICE", configuration = FeignConfig.class)
public interface OrderClient {
    @PutMapping("/orders/status/update/{orderId}")
    void updateStatusInOrderService(
            @PathVariable("orderId") Long orderId,
            @RequestParam("status") String status
    );
}
