package com.example.tournament.joinrequest.controller;

import com.example.tournament.joinrequest.entity.JoinRequest;
import com.example.tournament.joinrequest.service.JoinRequestService;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
@SecurityRequirement(name = "bearerAuth")
public class JoinRequestController {

    private final JoinRequestService joinRequestService;

    public JoinRequestController(JoinRequestService joinRequestService) {
        this.joinRequestService = joinRequestService;
    }

    @GetMapping("/join-requests/mine")
    public List<JoinRequest> getMyRequests(Authentication authentication) {
        return joinRequestService.findMine(authentication.getName());
    }

    @GetMapping("/tournaments/{tournamentId}/join-requests")
    public List<JoinRequest> getRequestsForTournament(
            @PathVariable UUID tournamentId,
            Authentication authentication
    ) {
        return joinRequestService.findForTournament(
                tournamentId,
                authentication.getName()
        );
    }

    @PostMapping("/teams/{teamId}/join-requests")
    public JoinRequest createRequest(
            @PathVariable UUID teamId,
            Authentication authentication
    ) {
        return joinRequestService.createRequest(
                teamId,
                authentication.getName()
        );
    }

    @PatchMapping("/join-requests/{requestId}")
    public JoinRequest reviewRequest(
            @PathVariable UUID requestId,
            @RequestBody ReviewRequestBody request,
            Authentication authentication
    ) {
        return joinRequestService.reviewRequest(
                requestId,
                request.status(),
                request.reason(),
                authentication.getName()
        );
    }

    public record ReviewRequestBody(String status, String reason) {
    }
}