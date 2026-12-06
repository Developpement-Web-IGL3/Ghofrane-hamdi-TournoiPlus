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
    public JoinRequest createRequest(
            UUID teamId,
            UUID tournamentId,
            String requesterEmail
    ) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Équipe introuvable"));

        if (team.getCreatedBy() == null
                || !team.getCreatedBy().getEmail().equalsIgnoreCase(requesterEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Seul le créateur de l’équipe peut envoyer cette demande");
        }

        TournamentEntity tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tournoi introuvable"));

        if (requestRepository.existsByTeam_IdAndTournament_Id(teamId, tournamentId)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cette équipe a déjà demandé à rejoindre ce tournoi");
        }

        JoinRequest request = new JoinRequest();
        request.setTeam(team);
        request.setTournament(tournament);

        return requestRepository.save(request);
    }

    @Transactional(readOnly = true)
    public List<JoinRequest> findForTournament(
            UUID tournamentId,
            String organizerEmail
    ) {
        TournamentEntity tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tournoi introuvable"));

        if (!tournament.getOwnerEmail().equalsIgnoreCase(organizerEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tu n’es pas l’organisateur de ce tournoi");
        }

        return requestRepository.findByTournament_Id(tournamentId);
    }

    public List<JoinRequest> findAll() {
        return requestRepository.findAll();
    }
}