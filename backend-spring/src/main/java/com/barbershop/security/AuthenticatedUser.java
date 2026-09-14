package com.barbershop.security;

import com.barbershop.entity.Role;
import lombok.Getter;

/**
 * Equivalent of req.user populated by the Express verifyToken middleware.
 */
@Getter
public class AuthenticatedUser {
    private final Long id;
    private final String email;
    private final Role role;

    public AuthenticatedUser(Long id, String email, Role role) {
        this.id = id;
        this.email = email;
        this.role = role;
    }
}
