package com.example.tournament.tournament.controller;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import com.example.tournament.tournament.entity.TournamentEntity;
import com.example.tournament.tournament.service.TournamentService;

@RestController
@RequestMapping("/api/tournaments")
public class TournamentController {

    private final TournamentService service;

    public TournamentController(TournamentService service) {
        this.service = service;
    }

    @GetMapping
    public List<TournamentEntity> getAllTournaments() {
        return service.findAll();
    }

    @GetMapping("/mine")
    @SecurityRequirement(name = "bearerAuth")
    public List<TournamentEntity> getMyTournaments(Authentication authentication) {
        return service.findMine(authentication.getName());
}

    @PostMapping
    @SecurityRequirement(name = "bearerAuth")
    public TournamentEntity createTournament(
            @RequestBody TournamentEntity tournament,
            Authentication authentication
    ) {
        tournament.setId(null);
        tournament.setOwnerEmail(authentication.getName());

        if (tournament.getStatus() == null || tournament.getStatus().isBlank()) {
            tournament.setStatus("OPEN");
        }

        return service.save(tournament);
    }
}
