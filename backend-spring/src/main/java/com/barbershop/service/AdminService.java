package com.barbershop.service;

import com.barbershop.dto.request.CreateBarberRequest;
import com.barbershop.dto.response.BarberResponse;
import com.barbershop.dto.response.CreateBarberResponse;
import com.barbershop.dto.response.QrCodeResponse;
import com.barbershop.dto.response.UpdateBarberResponse;
import com.barbershop.entity.Barber;
import com.barbershop.entity.BarberStatus;
import com.barbershop.entity.Role;
import com.barbershop.entity.User;
import com.barbershop.exception.ResourceNotFoundException;
import com.barbershop.repository.BarberRepository;
import com.barbershop.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final BarberRepository barberRepository;
    private final PasswordEncoder passwordEncoder;
    private final QrCodeService qrCodeService;
    private final String frontendUrl;

    public AdminService(UserRepository userRepository,
                         BarberRepository barberRepository,
                         PasswordEncoder passwordEncoder,
                         QrCodeService qrCodeService,
                         org.springframework.core.env.Environment env) {
        this.userRepository = userRepository;
        this.barberRepository = barberRepository;
        this.passwordEncoder = passwordEncoder;
        this.qrCodeService = qrCodeService;
        this.frontendUrl = env.getProperty("app.frontend-url", "http://localhost:3000");
    }

    @Transactional
    public CreateBarberResponse createBarber(CreateBarberRequest request) {
        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .name(request.getName())
                .phone(request.getPhone())
                .role(Role.barber)
                .build();
        user = userRepository.save(user);

        Barber barber = Barber.builder()
                .user(user)
                .name(request.getName())
                .status(BarberStatus.offline)
                .build();
        barber = barberRepository.save(barber);

        return new CreateBarberResponse(barber);
    }

    public List<BarberResponse> listBarbers() {
        return barberRepository.findAll().stream()
                .map(BarberResponse::withUser)
                .collect(Collectors.toList());
    }

    @Transactional
    public UpdateBarberResponse updateBarberStatus(Long id, BarberStatus status) {
        Barber barber = barberRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Barber not found"));
        barber.setStatus(status);
        barber = barberRepository.save(barber);
        return new UpdateBarberResponse(barber);
    }

    @Transactional
    public void deleteBarber(Long id) {
        barberRepository.findById(id).ifPresent(barber -> {
            barberRepository.deleteById(id);
            if (barber.getUser() != null) {
                userRepository.deleteById(barber.getUser().getId());
            }
        });
    }

    public QrCodeResponse generateQrCode() {
        String qrId = UUID.randomUUID().toString();
        String qrUrl = frontendUrl + "/queue/join?code=" + qrId;
        String qrCode = qrCodeService.toDataUrl(qrUrl);
        return new QrCodeResponse(qrId, qrUrl, qrCode, Instant.now());
    }
}
