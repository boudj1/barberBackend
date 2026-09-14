package com.barbershop.repository;

import com.barbershop.entity.QueueClient;
import com.barbershop.entity.QueueStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface QueueClientRepository extends JpaRepository<QueueClient, Long> {

    List<QueueClient> findByStatusOrderByPositionAsc(QueueStatus status);

    Optional<QueueClient> findFirstByStatusOrderByPositionDesc(QueueStatus status);

    long countByStatusAndPositionLessThan(QueueStatus status, Integer position);

    Optional<QueueClient> findFirstByStatusAndBarberIdOrderByPositionAsc(QueueStatus status, Long barberId);
}
