package com.example.ai_service.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;
import java.util.function.Function;
import java.util.List;

@Configuration
public class AiToolsConfig {

    @Bean
    public Function<com.example.ai_service.controller.OrderInfoRequest, String> getOrderDetails(RestTemplate restTemplate) {
        return request -> {
            try {
                // Calling Order Service via Eureka
                String url = "http://ORDER-SERVICE/orders/my-orders";

                // In a real flow, you'd pass the email in a header here.
                // For now, we fetch the list to see if the connection works.
                List<?> orders = restTemplate.getForObject(url, List.class);

                if (orders == null || orders.isEmpty()) {
                    return "I couldn't find any recent orders for " + request.email();
                }
                return "I found " + orders.size() + " orders in your history! Your most recent order is being prepared.";
            } catch (Exception e) {
                return "I can't check the order database right now. Please try again later.";
            }
        };
    }
}
