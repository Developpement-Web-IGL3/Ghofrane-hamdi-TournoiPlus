package com.example.tournament.team.controller;

import com.example.tournament.team.Team;
import com.example.tournament.team.service.TeamService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/teams")
public class TeamController {

    private final TeamService teamService;

    public TeamController(TeamService teamService) {
        this.teamService = teamService;
    }

    @GetMapping
    public List<Team> getAllTeams() {
        return teamService.getAllTeams();
    }

    @PostMapping
    public Team createTeam(
            @RequestBody CreateTeamRequest request,
            Authentication authentication
    ) {
        String creatorEmail = authentication.getName();
        return teamService.createTeam(request.name(), creatorEmail);
    }

    public record CreateTeamRequest(String name) {
    }
}