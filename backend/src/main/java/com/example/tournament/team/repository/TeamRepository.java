package com.example.tournament.team.repository;

import com.example.tournament.team.Team;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TeamRepository extends JpaRepository<Team, UUID> {

    boolean existsByNameIgnoreCase(String name);

    List<Team> findByTournament_Id(UUID tournamentId);

    List<Team> findByCreatedBy_EmailIgnoreCase(String email);

}
