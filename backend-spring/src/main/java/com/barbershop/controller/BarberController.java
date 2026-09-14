package com.barbershop.controller;

import com.barbershop.dto.response.GenericMessageResponse;
import com.barbershop.dto.response.NextClientResponse;
import com.barbershop.security.AuthenticatedUser;
import com.barbershop.service.BarberService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Gated by SecurityConfig with authenticated() only - the Express handlers call
 * verifyToken but never check req.user.role here, so this preserves that (any
 * logged-in admin/barber account can call these, not just barbers).
 */
@RestController
@RequestMapping("/api/barber")
public class BarberController {

    private final BarberService barberService;

    public BarberController(BarberService barberService) {
        this.barberService = barberService;
    }

    @GetMapping("/next-client/{barberId}")
    public ResponseEntity<NextClientResponse> getNextClient(@PathVariable Long barberId) {
        return ResponseEntity.ok(barberService.getNextClient(barberId));
    }

    @PostMapping("/complete/{clientId}")
    public ResponseEntity<GenericMessageResponse> completeClient(@PathVariable Long clientId,
                                                                   @AuthenticationPrincipal AuthenticatedUser user) {
        return ResponseEntity.ok(barberService.completeClient(clientId, user.getId()));
    }
}
