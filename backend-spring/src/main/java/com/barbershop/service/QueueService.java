package com.barbershop.service;

import com.barbershop.dto.request.EnrollRequest;
import com.barbershop.dto.response.QueueActionResponse;
import com.barbershop.dto.response.QueueEnrollResponse;
import com.barbershop.dto.response.QueueListResponse;
import com.barbershop.dto.response.QueueStatusResponse;
import com.barbershop.entity.QueueClient;
import com.barbershop.entity.QueueStatus;
import com.barbershop.exception.BadRequestException;
import com.barbershop.exception.ResourceNotFoundException;
import com.barbershop.repository.QueueClientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;

@Service
public class QueueService {

    private static final Set<QueueStatus> ALLOWED_CLIENT_TRANSITIONS =
            Set.of(QueueStatus.confirmed, QueueStatus.declined, QueueStatus.called);

    private final QueueClientRepository queueClientRepository;

    public QueueService(QueueClientRepository queueClientRepository) {
        this.queueClientRepository = queueClientRepository;
    }

    @Transactional
    public QueueEnrollResponse enroll(EnrollRequest request) {
        int nextPosition = queueClientRepository.findFirstByStatusOrderByPositionDesc(QueueStatus.waiting)
                .map(QueueClient::getPosition)
                .orElse(0) + 1;

        QueueClient client = QueueClient.builder()
                .name(request.getName())
                .phone(request.getPhone())
                .serviceId(request.getServiceId())
                .position(nextPosition)
                .status(QueueStatus.waiting)
                .build();

        client = queueClientRepository.save(client);

        String message = String.format("You are #%d in line. People ahead: %d", nextPosition, nextPosition - 1);
        return new QueueEnrollResponse(client, message);
    }

    public QueueListResponse listWaiting() {
        List<QueueClient> waiting = queueClientRepository.findByStatusOrderByPositionAsc(QueueStatus.waiting);
        return new QueueListResponse(waiting);
    }

    public QueueStatusResponse getStatus(Long clientId) {
        QueueClient client = queueClientRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        long ahead = queueClientRepository.countByStatusAndPositionLessThan(QueueStatus.waiting, client.getPosition());
        return new QueueStatusResponse(client, ahead);
    }

    @Transactional
    public QueueActionResponse updateStatus(Long clientId, QueueStatus status) {
        if (!ALLOWED_CLIENT_TRANSITIONS.contains(status)) {
            throw new BadRequestException("Invalid status");
        }

        QueueClient client = queueClientRepository.findById(clientId)
                .orElseThrow(() -> new ResourceNotFoundException("Client not found"));

        client.setStatus(status);
        client.setUpdatedAt(Instant.now());
        client = queueClientRepository.save(client);

        return new QueueActionResponse(client, "Appointment " + status);
    }
}
