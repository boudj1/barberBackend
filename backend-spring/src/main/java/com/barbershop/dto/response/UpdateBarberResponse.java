package com.barbershop.dto.response;

import com.barbershop.entity.Barber;
import lombok.Getter;

@Getter
public class UpdateBarberResponse {
    private final boolean success = true;
    private final BarberResponse barber;

    public UpdateBarberResponse(Barber barber) {
        this.barber = BarberResponse.withoutUser(barber);
    }
}
