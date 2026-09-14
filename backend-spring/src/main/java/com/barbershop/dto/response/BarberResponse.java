package com.barbershop.dto.response;

import com.barbershop.entity.Barber;
import com.barbershop.entity.BarberStatus;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;

import java.time.Instant;

/**
 * Mirrors the Express handler's `supabase.from('barbers').select('*, users(name, email, phone)')`:
 * the barber's own row plus a nested "users" object. The frontend reads
 * barber.users?.email / barber.users?.phone directly (AdminDashboard.jsx).
 */
@Getter
public class BarberResponse {
    private final Long id;
    @JsonProperty("user_id")
    private final Long userId;
    private final String name;
    private final BarberStatus status;
    @JsonProperty("current_client_id")
    private final Long currentClientId;
    @JsonProperty("created_at")
    private final Instant createdAt;
    private final UserSummary users;

    private BarberResponse(Barber barber, boolean includeUser) {
        this.id = barber.getId();
        this.userId = barber.getUser() != null ? barber.getUser().getId() : null;
        this.name = barber.getName();
        this.status = barber.getStatus();
        this.currentClientId = barber.getCurrentClientId();
        this.createdAt = barber.getCreatedAt();
        this.users = includeUser && barber.getUser() != null
                ? new UserSummary(barber.getUser().getName(), barber.getUser().getEmail(), barber.getUser().getPhone())
                : null;
    }

    public static BarberResponse withUser(Barber barber) {
        return new BarberResponse(barber, true);
    }

    public static BarberResponse withoutUser(Barber barber) {
        return new BarberResponse(barber, false);
    }

    @Getter
    public static class UserSummary {
        private final String name;
        private final String email;
        private final String phone;

        public UserSummary(String name, String email, String phone) {
            this.name = name;
            this.email = email;
            this.phone = phone;
        }
    }
}
