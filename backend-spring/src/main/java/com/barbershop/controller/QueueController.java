package com.barbershop.controller;

import com.barbershop.dto.request.EnrollRequest;
import com.barbershop.dto.request.StatusUpdateRequest;
import com.barbershop.dto.response.QueueActionResponse;
import com.barbershop.dto.response.QueueEnrollResponse;
import com.barbershop.dto.response.QueueListResponse;
import com.barbershop.dto.response.QueueStatusResponse;
import com.barbershop.service.QueueService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.validation.Valid;

/**
 * Public endpoints - permitAll in SecurityConfig, same as the Express routes
 * that never call verifyToken. The clientId in the URL is the client's ticket.
 */
@RestController
@RequestMapping("/api/queue")
public class QueueController {

    private final QueueService queueService;

    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    @PostMapping("/enroll")
    public ResponseEntity<QueueEnrollResponse> enroll(@Valid @RequestBody EnrollRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(queueService.enroll(request));
    }

    @GetMapping
    public ResponseEntity<QueueListResponse> listWaiting() {
        return ResponseEntity.ok(queueService.listWaiting());
    }

    @GetMapping("/{clientId}")
    public ResponseEntity<QueueStatusResponse> getStatus(@PathVariable Long clientId) {
        return ResponseEntity.ok(queueService.getStatus(clientId));
    }

    @PatchMapping("/{clientId}/status")
    public ResponseEntity<QueueActionResponse> updateStatus(@PathVariable Long clientId,
                                                              @Valid @RequestBody StatusUpdateRequest request) {
        return ResponseEntity.ok(queueService.updateStatus(clientId, request.getStatus()));
    }
}
