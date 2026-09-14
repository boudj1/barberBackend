package com.barbershop.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;
import java.time.Instant;

/**
 * Mirrors queue_clients exactly as the Express backend returned it (flat row,
 * FK ids as plain numbers, no nested joins) since the React frontend reads
 * client.position / client.name / client.phone / client.status directly.
 */
@Entity
@Table(name = "queue_clients")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QueueClient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer position;

    @Column(nullable = false)
    private String phone;

    @Column(nullable = false)
    private String name;

    @Column(name = "service_id")
    @JsonProperty("service_id")
    private Long serviceId;

    @Column(name = "barber_id")
    @JsonProperty("barber_id")
    private Long barberId;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private QueueStatus status = QueueStatus.waiting;

    @Column(name = "created_at")
    @JsonProperty("created_at")
    @Builder.Default
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at")
    @JsonProperty("updated_at")
    @Builder.Default
    private Instant updatedAt = Instant.now();
}
