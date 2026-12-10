package com.example.tournament.follow.controller;

import com.example.tournament.follow.service.FollowService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/follows")
@SecurityRequirement(name = "bearerAuth")
public class FollowController {
    private final FollowService service;

    public FollowController(FollowService service) { this.service = service; }

    @GetMapping
    public List<UUID> getMine(Authentication authentication) {
        return service.findMine(authentication.getName());
    }

    @PutMapping("/{tournamentId}")
    public void follow(@PathVariable UUID tournamentId, Authentication authentication) {
        service.follow(tournamentId, authentication.getName());
    }

    @DeleteMapping("/{tournamentId}")
    public void unfollow(@PathVariable UUID tournamentId, Authentication authentication) {
        service.unfollow(tournamentId, authentication.getName());
    }
}
