package com.example.tournament.team.service;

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

import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final UserRepository userRepository;
    private final TournamentRepository tournamentRepository;

    public TeamService(
            TeamRepository teamRepository,
            UserRepository userRepository,
            TournamentRepository tournamentRepository
    ) {
        this.teamRepository = teamRepository;
        this.userRepository = userRepository;
        this.tournamentRepository = tournamentRepository;
    }

    @Transactional(readOnly = true)
    public List<Team> findByTournament(UUID tournamentId, String organizerEmail) {
        TournamentEntity tournament = findTournament(tournamentId);
        verifyOrganizer(tournament, organizerEmail);
        return teamRepository.findByTournament_Id(tournamentId);
    }

    @Transactional(readOnly = true)
    public List<Team> findMine(String playerEmail) {
        String email = playerEmail.trim();
        return teamRepository.findAll().stream()
                .filter(team -> isOwner(team, email) || isMember(team, email))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Team> findAvailable(String playerEmail) {
        String email = playerEmail.trim().toLowerCase(Locale.ROOT);
        return teamRepository.findAll().stream()
                .filter(team -> team.getTournament() != null
                        && "OPEN".equalsIgnoreCase(team.getTournament().getStatus()))
                .filter(team -> !isMember(team, email))
                .filter(team -> memberCount(team) < team.getCapacity())
                .filter(team -> !isOwner(team, email))
                .toList();
    }

    @Transactional
    public Team updateTeam(UUID teamId, String name, int capacity, String email) {
        Team team = findOwnedTeam(teamId, email);
        String cleanName = name == null ? "" : name.trim();
        if (cleanName.isBlank() || capacity < 2 || capacity > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Le nom et une capacité comprise entre 2 et 100 sont obligatoires");
        }
        boolean nameTaken = teamRepository.existsByNameIgnoreCase(cleanName)
                && !team.getName().equalsIgnoreCase(cleanName);
        if (nameTaken) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ce nom d'équipe est déjà utilisé");
        }
        if (capacity < team.getMemberEmails().size()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "La capacité ne peut pas être inférieure au nombre de membres");
        }
        team.setName(cleanName);
        team.setCapacity(capacity);
        return teamRepository.save(team);
    }

    @Transactional
    public void deleteTeam(UUID teamId, String email) {
        teamRepository.delete(findOwnedTeam(teamId, email));
    }

    @Transactional
    public void removeMember(UUID teamId, String memberEmail, String requesterEmail) {
        Team team = findOwnedTeam(teamId, requesterEmail);
        String normalized = memberEmail == null ? "" : memberEmail.trim().toLowerCase(Locale.ROOT);
        if (!team.getMemberEmails().removeIf(value -> value.equalsIgnoreCase(normalized))) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Ce membre ne fait pas partie de l'équipe");
        }
        teamRepository.save(team);
    }

    private Team findOwnedTeam(UUID teamId, String email) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Équipe introuvable"));
        if (team.getCreatedBy() == null || !team.getCreatedBy().getEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Tu ne peux gérer que tes propres équipes");
        }
        return team;
    }

    private boolean isOwner(Team team, String email) {
        return team.getCreatedBy() != null
                && team.getCreatedBy().getEmail() != null
                && team.getCreatedBy().getEmail().equalsIgnoreCase(email);
    }

    private boolean isMember(Team team, String email) {
        return team.getMemberEmails() != null
                && team.getMemberEmails().stream()
                .filter(memberEmail -> memberEmail != null)
                .anyMatch(memberEmail -> memberEmail.equalsIgnoreCase(email));
    }

    private int memberCount(Team team) {
        return team.getMemberEmails() == null ? 0 : team.getMemberEmails().size();
    }

    @Transactional
    public Team createTeam(
            UUID tournamentId,
            String name,
            int capacity, 
            String organizerEmail
    ) {
        String cleanName = name == null ? "" : name.trim();

        if (cleanName.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Le nom de l’équipe est obligatoire");
        }

        if (capacity < 2 || capacity > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "La capacité doit être comprise entre 2 et 100");
        }

        if (teamRepository.existsByNameIgnoreCase(cleanName)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Une équipe porte déjà ce nom");
        }

        TournamentEntity tournament = findTournament(tournamentId);
        verifyOrganizer(tournament, organizerEmail);

        String email = organizerEmail.trim().toLowerCase(Locale.ROOT);
        UserEntity creator = userRepository.findById(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Organisateur introuvable"));

        Team team = new Team(cleanName, creator);
        team.setTournament(tournament);
        team.setCapacity(capacity);

        return teamRepository.save(team);
    }

    private TournamentEntity findTournament(UUID tournamentId) {
        return tournamentRepository.findById(tournamentId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tournoi introuvable"));
    }

    private void verifyOrganizer(TournamentEntity tournament, String email) {
        if (tournament.getOwnerEmail() == null
                || !tournament.getOwnerEmail().equalsIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tu n’es pas l’organisateur de ce tournoi");
        }
    }
}
