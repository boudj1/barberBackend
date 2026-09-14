package com.barbershop.dto.request;

import com.barbershop.entity.BarberStatus;
import lombok.Getter;
import lombok.Setter;

import javax.validation.constraints.NotNull;

@Getter
@Setter
public class UpdateBarberStatusRequest {

    @NotNull
    private BarberStatus status;
}
