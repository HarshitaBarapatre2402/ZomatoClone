package com.example.api_gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import javax.crypto.SecretKey;
import java.util.List;

@Component
public class AuthenticationFilter extends AbstractGatewayFilterFactory<AuthenticationFilter.Config> {

    private final String SECRET_KEY = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";

    // DAY 22 FIX: Removed /orders and /payments from this list.
    // This forces the filter to validate the token and inject the user email header.
    public static final List<String> openApiEndpoints = List.of(
            "/auth/register",
            "/auth/login",
            "/eureka",
            "/ws-order"
    );

    @Autowired
    private org.springframework.data.redis.core.StringRedisTemplate redisTemplate;

    public AuthenticationFilter() {
        super(Config.class);
    }

    public static class Config { }


    @Override
    public GatewayFilter apply(Config config) {
        return (exchange, chain) -> {
          String path = exchange.getRequest().getURI().getPath();

            // 1. ABSOLUTE BYPASS for WebSockets
            // SockJS sends requests to /ws-order/info, /ws-order/xhr, etc.
            if (path.contains("/ws-order")) {
                System.out.println("GATEWAY BYPASS: WebSocket Handshake allowed for: " + path);
                return chain.filter(exchange);
            }

            // 2. Pre-flight (OPTIONS) check
            if (exchange.getRequest().getMethod().name().equals("OPTIONS")) {
                return chain.filter(exchange);
            }

            // 3. Public Endpoints check
            if (openApiEndpoints.stream().anyMatch(path::contains)) {
                return chain.filter(exchange);
            }

            // 4. Token Validation
            String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                System.err.println("GATEWAY ERROR: Missing token for path: " + path);
                exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                return exchange.getResponse().setComplete();
            }

            String token = authHeader.substring(7);
            try {/*
                String tempEmail = redisTemplate.opsForValue().get("TOKEN_" + token);

                if (tempEmail == null) {
                    byte[] keyBytes = io.jsonwebtoken.io.Decoders.BASE64.decode(SECRET_KEY);
                    SecretKey key = io.jsonwebtoken.security.Keys.hmacShaKeyFor(keyBytes);
                    tempEmail = Jwts.parser().verifyWith(key).build()
                            .parseSignedClaims(token).getPayload().getSubject();
                }

                final String userEmail = tempEmail;

                if (userEmail != null) {
                    // SUCCESS: Inject header for downstream microservices
                    return chain.filter(exchange.mutate()
                            .request(r -> r.header("X-User-Email", userEmail))
                            .build());
                } else {
                    exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                    return exchange.getResponse().setComplete();
                }
*/
                byte[] keyBytes = io.jsonwebtoken.io.Decoders.BASE64.decode(SECRET_KEY);
                SecretKey key = io.jsonwebtoken.security.Keys.hmacShaKeyFor(keyBytes);

                // Parse the token once to get all claims
                Claims claims = Jwts.parser()
                        .verifyWith(key)
                        .build()
                        .parseSignedClaims(token)
                        .getPayload();

                String userEmail = claims.getSubject();
                String userRole = claims.get("role", String.class);

                if (userEmail != null && userRole != null) {
                    // SUCCESS: Inject BOTH Email and Role for downstream services
                    return chain.filter(exchange.mutate()
                            .request(r -> r.header("X-User-Email", userEmail)
                                    .header("X-User-Role", userRole))
                            .build());
                } else {
                    exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                    return exchange.getResponse().setComplete();
                }
            } catch (Exception e) {
                System.err.println("GATEWAY AUTH ERROR: " + e.getMessage());
                exchange.getResponse().setStatusCode(HttpStatus.UNAUTHORIZED);
                return exchange.getResponse().setComplete();
            }
        };
    }
}