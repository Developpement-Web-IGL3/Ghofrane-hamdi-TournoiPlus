package com.example.tournament.auth.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Locale;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.tournament.auth.dto.AuthDtos.AuthResponse;
import com.example.tournament.auth.dto.AuthDtos.LoginRequest;
import com.example.tournament.auth.dto.AuthDtos.RegisterRequest;
import com.example.tournament.auth.dto.AuthDtos.UserResponse;
import com.example.tournament.user.entity.UserEntity;
import com.example.tournament.user.repository.UserRepository;

@Service
public class AuthService {

    private static final Set<String> ALLOWED_ROLES =
            Set.of("ORGANISATEUR", "JOUEUR", "SPECTATEUR", "ARBITRE");

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final JwtEncoder jwtEncoder;

    public AuthService(
            UserRepository users,
            PasswordEncoder passwordEncoder,
            JwtEncoder jwtEncoder
    ) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.jwtEncoder = jwtEncoder;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String role = request.role().trim().toUpperCase(Locale.ROOT);

        if (!ALLOWED_ROLES.contains(role)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Rôle invalide");
        }

        if (users.existsById(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Adresse déjà utilisée");
        }

        UserEntity user = new UserEntity();
        user.setEmail(email);
        user.setName(request.name().trim());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setRole(role);

        return createSession(users.save(user));
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);

        UserEntity user = users.findById(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Identifiants invalides"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Identifiants invalides");
        }

        return createSession(user);
    }

    public UserResponse getProfile(String email) {
        UserEntity user = users.findById(email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Utilisateur introuvable"));

        return new UserResponse(user.getName(), user.getEmail(), user.getRole());
    }

    private AuthResponse createSession(UserEntity user) {
        Instant now = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("tournament-api")
                .issuedAt(now)
                .expiresAt(now.plus(60, ChronoUnit.MINUTES))
                .subject(user.getEmail())
                .claim("role", user.getRole())
                .build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        String token = jwtEncoder
                .encode(JwtEncoderParameters.from(header, claims))
                .getTokenValue();

        UserResponse userResponse =
                new UserResponse(user.getName(), user.getEmail(), user.getRole());

        return new AuthResponse(userResponse, token);
    }
}