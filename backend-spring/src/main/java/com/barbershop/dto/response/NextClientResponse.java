package com.barbershop.dto.response;

import com.barbershop.entity.QueueClient;
import lombok.Getter;

@Getter
public class NextClientResponse {
    private final QueueClient client; // null when nobody is confirmed and waiting for this barber

    public NextClientResponse(QueueClient client) {
        this.client = client;
    }
}
