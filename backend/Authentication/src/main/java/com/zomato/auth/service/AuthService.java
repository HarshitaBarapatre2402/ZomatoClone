package com.zomato.auth.service;

import com.zomato.auth.dto.AuthRequest;
import com.zomato.auth.dto.AuthResponse;
import com.zomato.auth.entity.User;
import com.zomato.auth.entity.UserRole;
import com.zomato.auth.repository.DriverRepository;
import com.zomato.auth.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final RedisTemplate<String, Object> redisTemplate;
    private final DriverRepository driverRepository;
    public String register(AuthRequest request) {
        // 1. Create the base User credentials record for authentication security
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPhoneNumber(request.getPhoneNumber());
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        UserRole assignedRole = UserRole.valueOf(String.valueOf(request.getRole()));
        user.setRole(assignedRole);
        userRepository.save(user);

        // 2. CRITICAL FIX: If they are a driver, populate the admin's fleet roster table!
        if (assignedRole == UserRole.ROLE_DELIVERY || "DRIVER".equals(request.getRole().toString())) {
            com.zomato.auth.entity.DeliveryDriver driverProfile = com.zomato.auth.entity.DeliveryDriver.builder()
                    .name(request.getName())
                    .email(request.getEmail())
                    .phoneNumber(request.getPhoneNumber())
                    .vehicleType("BIKE")
                    .licenseNumber("PENDING_SUBMISSION")
                    .verified(false)
                    .available(true)
                    .build();

            driverRepository.save(driverProfile);
        }

        return "User Registered Successfully";
    }

    // CHANGE: Changed return type from String to AuthResponse
    // Inside com.zomato.auth.service.AuthService.java

    public AuthResponse login(AuthRequest request) {
        // 1. Find user
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // 2. Verify password
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid credentials");
        }

        // --- FIX STARTED: Explicitly inject claims into the token ---
        java.util.Map<String, Object> extraClaims = new java.util.HashMap<>();
        extraClaims.put("role", user.getRole().name()); // Spelled exactly "role" to match Gateway!

        // Generate token by passing BOTH the extra claims map and the user
        String token = jwtService.generateToken(extraClaims, user);
        // --- FIX ENDED ---

        // 4. Save to Redis
        try {
            redisTemplate.opsForValue().set(
                    "TOKEN_" + token,
                    user.getEmail(),
                    10,
                    TimeUnit.HOURS
            );
        } catch (Exception e) {
            System.err.println("Redis is down: " + e.getMessage());
        }

        // 5. Return AuthResponse
        return AuthResponse.builder()
                .token(token)
                .email(user.getEmail())
                .role(String.valueOf(user.getRole()))
                .name(user.getName())
                .phoneNumber(user.getPhoneNumber())
                .build();
    }
}