package com.barbershop.repository;

import com.barbershop.entity.QueueHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QueueHistoryRepository extends JpaRepository<QueueHistory, Long> {
}
