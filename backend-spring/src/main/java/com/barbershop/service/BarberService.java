package com.barbershop.service;

import com.barbershop.dto.response.GenericMessageResponse;
import com.barbershop.dto.response.NextClientResponse;
import com.barbershop.entity.QueueClient;
import com.barbershop.entity.QueueHistory;
import com.barbershop.entity.QueueStatus;
import com.barbershop.exception.ResourceNotFoundException;
import com.barbershop.repository.QueueClientRepository;
import com.barbershop.repository.QueueHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
public class BarberService {

    private final QueueClientRepository queueClientRepository;
    private final QueueHistoryRepository queueHistoryRepository;

    public BarberService(QueueClientRepository queueClientRepository, QueueHistoryRepository queueHistoryRepository) {
        this.queueClientRepository = queueClientRepository;
        this.queueHistoryRepository = queueHistoryRepository;
    }

    public NextClientResponse getNextClient(Long barberId) {
        QueueClient client = queueClientRepository
                .findFirstByStatusAndBarberIdOrderByPositionAsc(QueueStatus.confirmed, barberId)
                .orElse(null);
        return new NextClientResponse(client);
    }

    @Transactional
    public GenericMessageResponse completeClient(Long clientId, Long actingUserId) {
        QueueClient client = queueClientRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        client.setStatus(QueueStatus.completed);
        queueClientRepository.save(client);

        // Preserves the Express handler's behavior exactly: it stores the JWT
        // subject's id (the logged-in user), not a barbers.id lookup.
        QueueHistory history = QueueHistory.builder()
                .clientId(clientId)
                .barberId(actingUserId)
                .completedAt(Instant.now())
                .build();
        queueHistoryRepository.save(history);

        return new GenericMessageResponse("Client completed");
    }
}
