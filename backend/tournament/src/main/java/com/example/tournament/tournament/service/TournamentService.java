package com.example.tournament.tournament.service;

import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;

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
                .orElseThrow(() -> new EntityNotFoundException("Tournoi introuvable"));
    }

    public TournamentEntity save(TournamentEntity tournament) {
        return repository.save(tournament);
    }

    public void delete(UUID id) {
        repository.deleteById(id);
    }
}