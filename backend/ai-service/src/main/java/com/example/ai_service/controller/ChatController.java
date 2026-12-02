package com.example.ai_service.controller;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

@RestController
@RequestMapping("/ai")
public class ChatController {

    private final ChatClient chatClient;
    private final RestTemplate restTemplate;

    public ChatController(ChatClient.Builder builder, RestTemplate restTemplate) {
        this.chatClient = builder.build();
        this.restTemplate = restTemplate;
    }

    @GetMapping("/chat")
    public String generateResponse(
            @RequestParam String message,
            @RequestHeader(value = "X-User-Email", required = false) String userEmail) {

        // 1. Identify the user (Identity Propagation from Day 22)
        // If the header is missing, we fall back to Guest (e.g., for direct testing)
        String currentUser = (userEmail != null) ? userEmail : "Guest";

        // 2. Fetch context from Restaurant Service
        String restaurantData;
        try {
            restaurantData = restTemplate.getForObject("http://RESTAURANT-SERVICE/restaurants", String.class);
        } catch (Exception e) {
            restaurantData = "Currently, our restaurant database is offline, but I can still chat with you!";
        }

        // 3. Build a Secure System Prompt
        // We tell the AI who the user is so it can personalize the conversation
        String systemPrompt = """
            You are the "Nagpur Delight" AI Assistant.
            User Identity: %s
            Restaurant Context: %s
            
            Guidelines:
            - If the user is not 'Guest', greet them warmly as a valued member.
            - Use the Restaurant Context to recommend places in Nagpur.
            - If the user asks 'Who am I?', tell them their email is %s.
            - Keep responses short, polite, and food-focused.
            """.formatted(currentUser, restaurantData, currentUser);

        // 4. Execute AI Call
        return chatClient.prompt()
                .system(systemPrompt)
                .user(message)                .call()
                .content();
    }
}

