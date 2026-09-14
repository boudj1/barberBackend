package com.barbershop.dto.response;

import com.barbershop.entity.QueueClient;
import lombok.Getter;

@Getter
public class QueueActionResponse {
    private final boolean success = true;
    private final QueueClient client;
    private final String message;

    public QueueActionResponse(QueueClient client, String message) {
        this.client = client;
        this.message = message;
    }
}
