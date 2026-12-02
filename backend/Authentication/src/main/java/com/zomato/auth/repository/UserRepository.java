package com.zomato.auth.repository;

import com.zomato.auth.entity.User;
import org.antlr.v4.runtime.misc.MultiMap;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    // Custom query to find a user by email for login purposes later
    Optional<User> findByEmail(String email);
}
