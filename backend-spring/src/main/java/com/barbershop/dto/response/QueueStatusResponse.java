package com.barbershop.dto.response;

import com.barbershop.entity.QueueClient;
import lombok.Getter;

@Getter
public class QueueStatusResponse {
    private final QueueClient client;
    private final long peopleAhead;
    private final String estimatedWait;

    public QueueStatusResponse(QueueClient client, long peopleAhead) {
        this.client = client;
        this.peopleAhead = peopleAhead;
        // Same formula/format as the Express handler: Math.ceil(ahead * 20) + ' min'
        this.estimatedWait = Math.round(peopleAhead * 20) + " min";
    }
}
