package com.example.tournament.match.service;

import com.example.tournament.match.entity.MatchEntity;
import com.example.tournament.match.repository.MatchRepository;
import com.example.tournament.team.Team;
import com.example.tournament.team.repository.TeamRepository;
import com.example.tournament.tournament.entity.TournamentEntity;
import com.example.tournament.tournament.repository.TournamentRepository;
import com.example.tournament.user.entity.UserEntity;
import com.example.tournament.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class MatchService {

    private final MatchRepository matchRepository;
    private final TournamentRepository tournamentRepository;
    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public MatchService(
            MatchRepository matchRepository,
            TournamentRepository tournamentRepository,
            TeamRepository teamRepository,
            UserRepository userRepository
    ) {
        this.matchRepository = matchRepository;
        this.tournamentRepository = tournamentRepository;
        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<MatchEntity> findByTournament(UUID tournamentId, String organizerEmail) {
        findOwnedTournament(tournamentId, organizerEmail);
        return matchRepository.findByTournament_IdOrderByStartAtAsc(tournamentId);
    }

    @Transactional
    public MatchEntity createMatch(
            UUID tournamentId,
            UUID homeTeamId,
            UUID awayTeamId,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String location,
            String refereeEmail,
            String organizerEmail
    ) {
        TournamentEntity tournament = findOwnedTournament(tournamentId, organizerEmail);

        if (homeTeamId.equals(awayTeamId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Les deux équipes doivent être différentes");
        }

        Team homeTeam = findTeamInTournament(homeTeamId, tournamentId);
        Team awayTeam = findTeamInTournament(awayTeamId, tournamentId);

        MatchEntity match = new MatchEntity();
        match.setTournament(tournament);
        match.setHomeTeam(homeTeam);
        match.setAwayTeam(awayTeam);
        updateMatchFields(match, startAt, endAt, location, refereeEmail);

        return matchRepository.save(match);
    }

    @Transactional
    public MatchEntity updateMatch(
            UUID matchId,
            UUID homeTeamId,
            UUID awayTeamId,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String location,
            String refereeEmail,
            String organizerEmail
    ) {
        MatchEntity match = findMatch(matchId);
        UUID tournamentId = match.getTournamentId();
        findOwnedTournament(tournamentId, organizerEmail);

        if (homeTeamId.equals(awayTeamId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Les deux équipes doivent être différentes");
        }

        match.setHomeTeam(findTeamInTournament(homeTeamId, tournamentId));
        match.setAwayTeam(findTeamInTournament(awayTeamId, tournamentId));
        updateMatchFields(match, startAt, endAt, location, refereeEmail);

        return matchRepository.save(match);
    }

    @Transactional
    public void deleteMatch(UUID matchId, String organizerEmail) {
        MatchEntity match = findMatch(matchId);
        findOwnedTournament(match.getTournamentId(), organizerEmail);
        matchRepository.delete(match);
    }

    private void updateMatchFields(
            MatchEntity match,
            LocalDateTime startAt,
            LocalDateTime endAt,
            String location,
            String refereeEmail
    ) {
        if (startAt == null || endAt == null || !endAt.isAfter(startAt)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La fin du match doit être après son début");
        }

        if (location == null || location.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Le lieu du match est obligatoire");
        }

        match.setStartAt(startAt);
        match.setEndAt(endAt);
        match.setLocation(location.trim());

        if (refereeEmail == null || refereeEmail.isBlank()) {
            match.setReferee(null);
        } else {
            UserEntity referee = userRepository.findById(refereeEmail.trim().toLowerCase())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND, "Arbitre introuvable"));

            if (!"ARBITRE".equalsIgnoreCase(referee.getRole())) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Le compte choisi n’est pas un arbitre");
            }

            match.setReferee(referee);
        }
    }

    private TournamentEntity findOwnedTournament(UUID tournamentId, String organizerEmail) {
        TournamentEntity tournament = tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tournoi introuvable"));

        if (tournament.getOwnerEmail() == null
                || !tournament.getOwnerEmail().equalsIgnoreCase(organizerEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tu n’es pas l’organisateur de ce tournoi");
        }

        return tournament;
    }

    private Team findTeamInTournament(UUID teamId, UUID tournamentId) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Équipe introuvable"));

        if (!tournamentId.equals(team.getTournamentId())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Les équipes doivent appartenir à ce tournoi");
        }

        return team;
    }

    private MatchEntity findMatch(UUID matchId) {
        return matchRepository.findById(matchId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Match introuvable"));
    }
}