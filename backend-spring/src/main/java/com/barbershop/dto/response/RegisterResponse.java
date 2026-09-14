package com.barbershop.dto.response;

import com.barbershop.entity.Role;
import lombok.Getter;

@Getter
public class RegisterResponse {
    private final boolean success = true;
    private final UserSummary user;
    private final String token;

    public RegisterResponse(UserSummary user, String token) {
        this.user = user;
        this.token = token;
    }

    @Getter
    public static class UserSummary {
        private final Long id;
        private final String email;
        private final Role role;

        public UserSummary(Long id, String email, Role role) {
            this.id = id;
            this.email = email;
            this.role = role;
        }
    }
}
