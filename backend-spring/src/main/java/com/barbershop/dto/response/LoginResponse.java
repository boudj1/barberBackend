package com.barbershop.dto.response;

import com.barbershop.entity.Role;
import lombok.Getter;

@Getter
public class LoginResponse {
    private final boolean success = true;
    private final UserSummary user;
    private final String token;

    public LoginResponse(UserSummary user, String token) {
        this.user = user;
        this.token = token;
    }

    @Getter
    public static class UserSummary {
        private final Long id;
        private final String email;
        private final String name;
        private final Role role;

        public UserSummary(Long id, String email, String name, Role role) {
            this.id = id;
            this.email = email;
            this.name = name;
            this.role = role;
        }
    }
}
