package com.barbershop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// UserDetailsServiceAutoConfiguration is excluded because auth is fully custom
// (JWT + JPA in AuthService/JwtAuthFilter) - without this, Spring Boot generates
// an unused default in-memory user/password on every startup.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class BarbershopApplication {

    public static void main(String[] args) {
        SpringApplication.run(BarbershopApplication.class, args);
    }
}
