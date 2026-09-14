package com.barbershop.controller;

import com.barbershop.dto.request.CreateBarberRequest;
import com.barbershop.dto.request.UpdateBarberStatusRequest;
import com.barbershop.dto.response.BarberResponse;
import com.barbershop.dto.response.CreateBarberResponse;
import com.barbershop.dto.response.GenericMessageResponse;
import com.barbershop.dto.response.QrCodeResponse;
import com.barbershop.dto.response.UpdateBarberResponse;
import com.barbershop.service.AdminService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.validation.Valid;
import java.util.List;

/**
 * Every route here is gated by SecurityConfig with hasRole("ADMIN"), same
 * effect as the `if (req.user.role !== 'admin')` check in each Express handler.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @PostMapping("/barbers")
    public ResponseEntity<CreateBarberResponse> createBarber(@Valid @RequestBody CreateBarberRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createBarber(request));
    }

    @GetMapping("/barbers")
    public ResponseEntity<List<BarberResponse>> listBarbers() {
        return ResponseEntity.ok(adminService.listBarbers());
    }

    @PatchMapping("/barbers/{id}")
    public ResponseEntity<UpdateBarberResponse> updateBarberStatus(@PathVariable Long id,
                                                                     @Valid @RequestBody UpdateBarberStatusRequest request) {
        return ResponseEntity.ok(adminService.updateBarberStatus(id, request.getStatus()));
    }

    @DeleteMapping("/barbers/{id}")
    public ResponseEntity<GenericMessageResponse> deleteBarber(@PathVariable Long id) {
        adminService.deleteBarber(id);
        return ResponseEntity.ok(new GenericMessageResponse("Barber deleted"));
    }

    @PostMapping("/qr-code")
    public ResponseEntity<QrCodeResponse> generateQrCode() {
        return ResponseEntity.ok(adminService.generateQrCode());
    }
}
