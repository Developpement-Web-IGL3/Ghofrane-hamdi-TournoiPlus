package com.example.tournament.team.service;

import com.example.tournament.team.Team;
import com.example.tournament.team.repository.TeamRepository;
import com.example.tournament.user.entity.UserEntity;
import com.example.tournament.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserRepository userRepository;

    public TeamService(
            TeamRepository teamRepository,
            UserRepository userRepository
    ) {
        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
    }

    public List<Team> getAllTeams() {
        return teamRepository.findAll();
    }

    @Transactional
    public Team createTeam(String name, String creatorEmail) {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("Le nom de l’équipe est obligatoire.");
        }

        String cleanName = name.trim();

        if (teamRepository.existsByNameIgnoreCase(cleanName)) {
            throw new IllegalArgumentException("Une équipe porte déjà ce nom.");
        }

        UserEntity creator = userRepository.findById(creatorEmail)
                .orElseThrow(() ->
                        new IllegalArgumentException("Utilisateur créateur introuvable."));

        return teamRepository.save(new Team(cleanName, creator));
    }
}