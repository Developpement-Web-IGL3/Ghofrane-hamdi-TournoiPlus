package com.example.tournament.tournament.service;

import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.example.tournament.tournament.entity.TournamentEntity;
import com.example.tournament.tournament.repository.TournamentRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class TournamentService {

    private final TournamentRepository repository;

    public TournamentService(TournamentRepository repository) {
        this.repository = repository;
    }

    public List<TournamentEntity> findAll() {
        return repository.findAll();
    }

    public List<TournamentEntity> findMine(String ownerEmail) {
        return repository.findByOwnerEmailIgnoreCase(ownerEmail);
    }

    public TournamentEntity findById(UUID id) {
        return repository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException("Tournoi introuvable"));
    }

    public TournamentEntity save(TournamentEntity tournament) {
        return repository.save(tournament);
    }

    public TournamentEntity update(
            UUID id,
            TournamentEntity changes,
            String organizerEmail
    ) {
        TournamentEntity tournament = repository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException("Tournoi introuvable"));

        if (tournament.getOwnerEmail() == null
                || !tournament.getOwnerEmail().equalsIgnoreCase(organizerEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tu ne peux modifier que tes propres tournois");
        }

        if (changes.getStartDate() == null
                || changes.getEndDate() == null
                || changes.getEndDate().isBefore(changes.getStartDate())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La date de fin doit être égale ou postérieure à la date de début");
        }

        tournament.setName(changes.getName());
        tournament.setSport(changes.getSport());
        tournament.setStartDate(changes.getStartDate());
        tournament.setEndDate(changes.getEndDate());
        tournament.setLocation(changes.getLocation());
        tournament.setDescription(changes.getDescription());
        tournament.setRules(changes.getRules());
        tournament.setFormat(changes.getFormat());
        tournament.setStatus(changes.getStatus());
        tournament.setMaxTeams(changes.getMaxTeams());

        return repository.save(tournament);
    }

    public void delete(UUID id, String organizerEmail) {
        TournamentEntity tournament = repository.findById(id)
                .orElseThrow(() ->
                        new EntityNotFoundException("Tournoi introuvable"));

        if (tournament.getOwnerEmail() == null
                || !tournament.getOwnerEmail().equalsIgnoreCase(organizerEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Tu ne peux supprimer que tes propres tournois");
        }

        repository.delete(tournament);
    }
}