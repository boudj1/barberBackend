package com.barbershop.service;

import com.barbershop.dto.request.LoginRequest;
import com.barbershop.dto.request.RegisterRequest;
import com.barbershop.dto.response.LoginResponse;
import com.barbershop.dto.response.RegisterResponse;
import com.barbershop.entity.Role;
import com.barbershop.entity.User;
import com.barbershop.exception.ConflictException;
import com.barbershop.exception.UnauthorizedException;
import com.barbershop.repository.UserRepository;
import com.barbershop.security.JwtService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public RegisterResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("User already exists");
        }

        Role role = request.getRole() != null ? Role.valueOf(request.getRole()) : Role.client;

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .name(request.getName())
                .phone(request.getPhone())
                .role(role)
                .build();

        user = userRepository.save(user);

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new RegisterResponse(
                new RegisterResponse.UserSummary(user.getId(), user.getEmail(), user.getRole()),
                token);
    }

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid credentials"));

        if (user.getPasswordHash() == null || !passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Invalid credentials");
        }

        String token = jwtService.generateToken(user.getId(), user.getEmail(), user.getRole());
        return new LoginResponse(
                new LoginResponse.UserSummary(user.getId(), user.getEmail(), user.getName(), user.getRole()),
                token);
    }
}
