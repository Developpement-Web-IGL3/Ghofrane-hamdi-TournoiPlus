package com.example.tournament.joinrequest.service;

import com.example.tournament.joinrequest.entity.JoinRequest;
import com.example.tournament.joinrequest.repository.JoinRequestRepository;
import com.example.tournament.team.Team;
import com.example.tournament.team.repository.TeamRepository;
import com.example.tournament.tournament.entity.TournamentEntity;
import com.example.tournament.tournament.repository.TournamentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class JoinRequestService {

    private final JoinRequestRepository requestRepository;
    private final TeamRepository teamRepository;
    private final TournamentRepository tournamentRepository;

    public JoinRequestService(
            JoinRequestRepository requestRepository,
            TeamRepository teamRepository,
            TournamentRepository tournamentRepository
    ) {
        this.requestRepository = requestRepository;
        this.teamRepository = teamRepository;
        this.tournamentRepository = tournamentRepository;
    }

    @Transactional
    public JoinRequest createRequest(UUID teamId, String playerEmail) {
        String email = playerEmail.trim().toLowerCase(Locale.ROOT);

        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Équipe introuvable"));

        if (team.getCreatedBy() != null
                && team.getCreatedBy().getEmail() != null
                && team.getCreatedBy().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le créateur ne peut pas demander à rejoindre sa propre équipe");
        }

        ensureMemberCollection(team);
        if (team.getMemberEmails().size() >= team.getCapacity()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Cette équipe est complète");
        }

        if (requestRepository.existsByTeam_IdAndPlayerEmailIgnoreCaseAndStatusIn(
                teamId, email, List.of("PENDING", "APPROVED"))) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Une demande active existe déjà pour cette équipe");
        }

        JoinRequest request = new JoinRequest();
        request.setTeam(team);
        request.setTournament(team.getTournament());
        request.setPlayerEmail(email);
        request.setStatus("PENDING");
        request.setReason("");

        return requestRepository.save(request);
    }

    @Transactional(readOnly = true)
    public List<JoinRequest> findMine(String playerEmail) {
        return requestRepository.findByPlayerEmailIgnoreCase(playerEmail);
    }

    @Transactional(readOnly = true)
    public List<JoinRequest> findForTournament(
            UUID tournamentId,
            String organizerEmail
    ) {
        TournamentEntity tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tournoi introuvable"));

        verifyOrganizer(tournament, organizerEmail);

        return requestRepository.findByTeam_Tournament_Id(tournamentId);
    }

    @Transactional
    public JoinRequest reviewRequest(
            UUID requestId,
            String status,
            String reason,
            String organizerEmail
    ) {
        JoinRequest request = requestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Demande introuvable"));

        TournamentEntity tournament = request.getTeam().getTournament();
        verifyOrganizer(tournament, organizerEmail);

        String normalizedStatus = status == null
                ? ""
                : status.trim().toUpperCase(Locale.ROOT);

        if (!normalizedStatus.equals("APPROVED")
                && !normalizedStatus.equals("REJECTED")) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le statut doit être APPROVED ou REJECTED");
        }

        if (normalizedStatus.equals("APPROVED")) {
            Team team = request.getTeam();
            ensureMemberCollection(team);

            if (team.getMemberEmails().size() >= team.getCapacity()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Cette équipe est complète");
            }

            team.getMemberEmails().add(request.getPlayerEmail());
            teamRepository.save(team);
        }

        request.setStatus(normalizedStatus);
        request.setReason(reason == null ? "" : reason.trim());

        return requestRepository.save(request);
    }

    private void verifyOrganizer(
            TournamentEntity tournament,
            String organizerEmail
    ) {
        if (tournament.getOwnerEmail() == null
                || !tournament.getOwnerEmail().equalsIgnoreCase(organizerEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tu n’es pas l’organisateur de ce tournoi");
        }
    }

    /**
     * Keeps requests compatible with teams loaded from older database rows
     * where the element collection may be null.
     */
    private void ensureMemberCollection(Team team) {
        if (team.getMemberEmails() == null) {
            team.setMemberEmails(new java.util.LinkedHashSet<>());
        }
    }
}
