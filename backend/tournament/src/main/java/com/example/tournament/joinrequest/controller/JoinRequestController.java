package com.example.tournament.joinrequest.controller;

import com.example.tournament.joinrequest.entity.JoinRequest;
import com.example.tournament.joinrequest.service.JoinRequestService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/join-requests")
@SecurityRequirement(name = "bearerAuth")
public class JoinRequestController {

    private final JoinRequestService joinRequestService;

    public JoinRequestController(JoinRequestService joinRequestService) {
        this.joinRequestService = joinRequestService;
    }

    @PostMapping
    public JoinRequest createRequest(
            @RequestBody CreateJoinRequestRequest request,
            Authentication authentication
    ) {
        return joinRequestService.createRequest(
                request.teamId(),
                request.tournamentId(),
                authentication.getName()
        );
    }

    @GetMapping("/tournament/{tournamentId}")
    public List<JoinRequest> getRequestsForTournament(
            @PathVariable UUID tournamentId,
            Authentication authentication
    ) {
        return joinRequestService.findForTournament(
                tournamentId,
                authentication.getName()
        );
    }

    public record CreateJoinRequestRequest(UUID teamId, UUID tournamentId) {
    }
}
