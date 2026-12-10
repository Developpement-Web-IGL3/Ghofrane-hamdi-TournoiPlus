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
    public List<JoinRequestResponse> getMyRequests(Authentication authentication) {
        return joinRequestService.findMine(authentication.getName()).stream()
                .map(JoinRequestResponse::from)
                .toList();
    }

    @GetMapping("/tournaments/{tournamentId}/join-requests")
    public List<JoinRequestResponse> getRequestsForTournament(
            @PathVariable UUID tournamentId,
            Authentication authentication
    ) {
        return joinRequestService.findForTournament(tournamentId, authentication.getName()).stream()
                .map(JoinRequestResponse::from)
                .toList();
    }

    @PostMapping("/teams/{teamId}/join-requests")
    public JoinRequestResponse createRequest(
            @PathVariable UUID teamId,
            Authentication authentication
    ) {
        return JoinRequestResponse.from(joinRequestService.createRequest(
                teamId,
                authentication.getName()
        ));
    }

    @PatchMapping("/join-requests/{requestId}")
    public JoinRequestResponse reviewRequest(
            @PathVariable UUID requestId,
            @RequestBody ReviewRequestBody request,
            Authentication authentication
    ) {
        return JoinRequestResponse.from(joinRequestService.reviewRequest(
                requestId,
                request.status(),
                request.reason(),
                authentication.getName()
        ));
    }

    public record ReviewRequestBody(String status, String reason) {
    }

    public record JoinRequestResponse(
            UUID id,
            UUID teamId,
            String teamName,
            String playerEmail,
            String status,
            String reason
    ) {
        static JoinRequestResponse from(JoinRequest request) {
            return new JoinRequestResponse(
                    request.getId(),
                    request.getTeamId(),
                    request.getTeamName(),
                    request.getPlayerEmail(),
                    request.getStatus(),
                    request.getReason()
            );
        }
    }
}
