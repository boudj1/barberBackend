package com.barbershop.dto.response;

import com.barbershop.entity.Barber;
import com.barbershop.entity.BarberStatus;
import lombok.Getter;

@Getter
public class CreateBarberResponse {
    private final boolean success = true;
    private final BarberSummary barber;

    public CreateBarberResponse(Barber barber) {
        this.barber = new BarberSummary(barber.getId(), barber.getName(), barber.getStatus());
    }

    @Getter
    public static class BarberSummary {
        private final Long id;
        private final String name;
        private final BarberStatus status;

        public BarberSummary(Long id, String name, BarberStatus status) {
            this.id = id;
            this.name = name;
            this.status = status;
        }
    }
}
