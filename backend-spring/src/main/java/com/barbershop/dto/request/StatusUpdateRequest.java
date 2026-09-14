package com.barbershop.dto.request;

import com.barbershop.entity.QueueStatus;
import lombok.Getter;
import lombok.Setter;

import javax.validation.constraints.NotNull;

@Getter
@Setter
public class StatusUpdateRequest {

    @NotNull
    private QueueStatus status;
}
