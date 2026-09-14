package com.barbershop.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;
import java.time.Instant;

@Entity
@Table(name = "queue_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QueueHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "client_id")
    private Long clientId;

    @Column(name = "barber_id")
    private Long barberId;

    @Column(name = "service_id")
    private Long serviceId;

    @Column(name = "wait_time")
    private Integer waitTime;

    @Column(name = "service_time")
    private Integer serviceTime;

    @Column(name = "completed_at")
    @Builder.Default
    private Instant completedAt = Instant.now();
}
