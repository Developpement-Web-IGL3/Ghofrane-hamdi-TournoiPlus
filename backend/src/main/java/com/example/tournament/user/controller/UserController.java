package com.example.tournament.user.controller;

import com.example.tournament.user.repository.UserRepository;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@SecurityRequirement(name = "bearerAuth")
public class UserController {
    private final UserRepository users;

    public UserController(UserRepository users) {
        this.users = users;
    }

    @GetMapping("/referees")
    public List<UserSummary> getReferees(Authentication authentication) {
        return users.findByRoleIgnoreCaseOrderByNameAsc("ARBITRE").stream()
                .map(user -> new UserSummary(user.getName(), user.getEmail()))
                .toList();
    }

    public record UserSummary(String name, String email) {}
}
