package com.example.tournament.match.controller;

import com.example.tournament.match.entity.MatchEntity;
import com.example.tournament.match.service.MatchService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "bearerAuth")
public class MatchController {

    private final MatchService matchService;

    public MatchController(MatchService matchService) {
        this.matchService = matchService;
    }

    @GetMapping("/matches")
    public List<MatchEntity> getAllMatches() {
        return matchService.findAllPublic();
    }

    @GetMapping("/matches/mine")
    public List<MatchEntity> getMyMatches(Authentication authentication) {
        return matchService.findMine(authentication.getName());
    }

    @GetMapping("/matches/assigned")
    public List<MatchEntity> getAssignedMatches(Authentication authentication) {
        return matchService.findAssigned(authentication.getName());
    }

    @GetMapping("/tournaments/{tournamentId}/matches")
    public List<MatchEntity> getTournamentMatches(
            @PathVariable UUID tournamentId,
            Authentication authentication
    ) {
        return matchService.findByTournament(
                tournamentId,
                authentication.getName()
        );
    }

    @PostMapping("/tournaments/{tournamentId}/matches")
    public MatchEntity createMatch(
            @PathVariable UUID tournamentId,
            @RequestBody MatchRequest request,
            Authentication authentication
    ) {
        return matchService.createMatch(
                tournamentId,
                request.homeTeamId(),
                request.awayTeamId(),
                request.startAt(),
                request.endAt(),
                request.location(),
                request.refereeEmail(),
                authentication.getName()
        );
    }

    @PutMapping("/matches/{matchId}")
    public MatchEntity updateMatch(
            @PathVariable UUID matchId,
            @RequestBody MatchRequest request,
            Authentication authentication
    ) {
        return matchService.updateMatch(
                matchId,
                request.homeTeamId(),
                request.awayTeamId(),
                request.startAt(),
                request.endAt(),
                request.location(),
                request.refereeEmail(),
                authentication.getName()
        );
    }

    @DeleteMapping("/matches/{matchId}")
    public void deleteMatch(
            @PathVariable UUID matchId,
            Authentication authentication
    ) {
        matchService.deleteMatch(matchId, authentication.getName());
    }

    @PatchMapping("/matches/{matchId}/score")
    public MatchEntity updateScore(
            @PathVariable UUID matchId,
            @RequestBody ScoreRequest request,
            Authentication authentication
    ) {
        return matchService.updateScore(
                matchId,
                request.homeScore(),
                request.awayScore(),
                authentication.getName()
        );
    }

    @PatchMapping("/matches/{matchId}/player-points")
    public MatchEntity updatePlayerPoints(
            @PathVariable UUID matchId,
            @RequestBody PlayerPointsRequest request,
            Authentication authentication
    ) {
        return matchService.updatePlayerPoints(
                matchId,
                request.playerEmail(),
                request.points(),
                authentication.getName()
        );
    }

    public record MatchRequest(
            UUID homeTeamId,
            UUID awayTeamId,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String location,
            String refereeEmail
    ) {
    }

    public record ScoreRequest(Integer homeScore, Integer awayScore) {
    }

    public record PlayerPointsRequest(String playerEmail, Integer points) {
    }
}
