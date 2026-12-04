package com.example.tournament.tournament.repository;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import com.example.tournament.tournament.entity.TournamentEntity;

public interface TournamentRepository
        extends JpaRepository<TournamentEntity, UUID> {
}