package com.example.restaurant_service.repository;

import com.example.restaurant_service.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    List<AuditLog> findByOrderByTimestampDesc(); // Shows newest logs first
}
