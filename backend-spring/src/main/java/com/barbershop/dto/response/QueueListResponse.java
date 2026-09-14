package com.barbershop.dto.response;

import com.barbershop.entity.QueueClient;
import lombok.Getter;

import java.util.List;

@Getter
public class QueueListResponse {
    private final long totalWaiting;
    private final List<QueueClient> queue;
    private final long avgWaitTime;

    public QueueListResponse(List<QueueClient> queue) {
        this.queue = queue;
        this.totalWaiting = queue.size();
        // Same formula as the Express handler: Math.ceil((data.length * 20) / 60)
        this.avgWaitTime = (long) Math.ceil((queue.size() * 20) / 60.0);
    }
}
