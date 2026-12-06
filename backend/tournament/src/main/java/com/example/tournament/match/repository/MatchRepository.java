package com.example.tournament.match.repository;

import com.example.tournament.match.entity.MatchEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface MatchRepository extends JpaRepository<MatchEntity, UUID> {

    List<MatchEntity> findByTournament_IdOrderByStartAtAsc(UUID tournamentId);

    List<MatchEntity> findByReferee_EmailIgnoreCaseOrderByStartAtAsc(String refereeEmail);
}