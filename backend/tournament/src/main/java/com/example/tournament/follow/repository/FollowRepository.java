package com.example.tournament.follow.repository;

import com.example.tournament.follow.entity.FollowEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FollowRepository extends JpaRepository<FollowEntity, UUID> {
    List<FollowEntity> findByUser_EmailIgnoreCase(String email);
    List<FollowEntity> findByTournament_Id(UUID tournamentId);
    Optional<FollowEntity> findByUser_EmailIgnoreCaseAndTournament_Id(String email, UUID tournamentId);
}
