package com.barbershop;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest
@ActiveProfiles("test")
class BarbershopApplicationTests {

    @Test
    void contextLoads() {
        // Verifies every bean (security filter chain, JPA repositories, entity
        // mappings, controllers) wires up correctly.
    }
}
