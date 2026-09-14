package com.barbershop.dto.response;

import com.barbershop.entity.QueueClient;
import lombok.Getter;

@Getter
public class QueueEnrollResponse {
    private final boolean success = true;
    private final QueueClient client;
    private final String message;

    public QueueEnrollResponse(QueueClient client, String message) {
        this.client = client;
        this.message = message;
    }
}
