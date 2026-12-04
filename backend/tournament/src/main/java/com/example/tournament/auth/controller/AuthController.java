package com.example.tournament.auth.controller;

import com.example.tournament.auth.dto.AuthDtos.AuthResponse;
import com.example.tournament.auth.dto.AuthDtos.LoginRequest;
import com.example.tournament.auth.dto.AuthDtos.RegisterRequest;
import com.example.tournament.auth.dto.AuthDtos.UserResponse;
import com.example.tournament.auth.service.AuthService;

import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return authService.getProfile(authentication.getName());
    }
}