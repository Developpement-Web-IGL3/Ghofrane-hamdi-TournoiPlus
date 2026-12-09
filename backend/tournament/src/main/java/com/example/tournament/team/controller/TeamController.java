package com.example.tournament.team.controller;

import com.example.tournament.team.Team;
import com.example.tournament.team.service.TeamService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import com.example.tournament.tournament.entity.TournamentEntity;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "bearerAuth")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping("/tournaments/{tournamentId}/teams")
    public List<Team> getTeamsForTournament(
            @PathVariable UUID tournamentId,
            Authentication authentication
    ) {
        return teamService.findByTournament(
                tournamentId,
                authentication.getName()
        );
    }

    @PostMapping("/tournaments/{tournamentId}/teams")
    public Team createTeam(
            @PathVariable UUID tournamentId,
            @RequestBody CreateTeamRequest request,
            Authentication authentication
    ) {
        return teamService.createTeam(
                tournamentId,
                request.name(),
                request.capacity(),
                authentication.getName()
        );
    }

    @GetMapping("/teams/mine")
    public List<Team> getMyTeams(Authentication authentication) {
        return teamService.findMine(authentication.getName());
    }

    @GetMapping("/teams/available")
    public List<AvailableTeamResponse> getAvailableTeams(Authentication authentication) {
        return teamService.findAvailable(authentication.getName()).stream()
                .map(team -> new AvailableTeamResponse(team, team.getTournament()))
                .toList();
    }

    @PutMapping("/teams/{teamId}")
    public Team updateTeam(@PathVariable UUID teamId, @RequestBody CreateTeamRequest request,
                           Authentication authentication) {
        return teamService.updateTeam(teamId, request.name(), request.capacity(), authentication.getName());
    }

    @DeleteMapping("/teams/{teamId}")
    public void deleteTeam(@PathVariable UUID teamId, Authentication authentication) {
        teamService.deleteTeam(teamId, authentication.getName());
    }

    @DeleteMapping("/teams/{teamId}/members")
    public void removeMember(@PathVariable UUID teamId, @RequestParam("email") String email,
                             Authentication authentication) {
        teamService.removeMember(teamId, email, authentication.getName());
    }

    public record CreateTeamRequest(String name, int capacity) {
    }

    public record AvailableTeamResponse(Team team, TournamentEntity tournament) {
    }
}
