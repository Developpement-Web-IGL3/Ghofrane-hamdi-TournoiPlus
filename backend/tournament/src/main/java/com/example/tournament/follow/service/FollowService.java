package com.example.tournament.follow.service;

import com.example.tournament.follow.entity.FollowEntity;
import com.example.tournament.follow.repository.FollowRepository;
import com.example.tournament.tournament.entity.TournamentEntity;
import com.example.tournament.tournament.repository.TournamentRepository;
import com.example.tournament.user.entity.UserEntity;
import com.example.tournament.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class FollowService {
    private final FollowRepository follows;
    private final TournamentRepository tournaments;
    private final UserRepository users;

    public FollowService(FollowRepository follows, TournamentRepository tournaments, UserRepository users) {
        this.follows = follows;
        this.tournaments = tournaments;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<UUID> findMine(String email) {
        return follows.findByUser_EmailIgnoreCase(normalize(email)).stream()
                .map(FollowEntity::getTournamentId).toList();
    }

    @Transactional
    public void follow(UUID tournamentId, String email) {
        String normalizedEmail = normalize(email);
        if (follows.findByUser_EmailIgnoreCaseAndTournament_Id(normalizedEmail, tournamentId).isPresent()) return;
        UserEntity user = users.findById(normalizedEmail).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        TournamentEntity tournament = tournaments.findById(tournamentId).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Tournoi introuvable"));
        follows.save(new FollowEntity(user, tournament));
    }

    @Transactional
    public void unfollow(UUID tournamentId, String email) {
        follows.findByUser_EmailIgnoreCaseAndTournament_Id(normalize(email), tournamentId)
                .ifPresent(follows::delete);
    }

    private String normalize(String email) { return email.trim().toLowerCase(Locale.ROOT); }
}
