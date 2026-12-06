package com.example.tournament.joinrequest.repository;

import com.example.tournament.joinrequest.entity.JoinRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface JoinRequestRepository
        extends JpaRepository<JoinRequest, UUID> {

    List<JoinRequest> findByPlayerEmailIgnoreCase(String playerEmail);

    List<JoinRequest> findByTeam_Tournament_Id(UUID tournamentId);

    boolean existsByTeam_IdAndPlayerEmailIgnoreCaseAndStatusIn(
            UUID teamId,
            String playerEmail,
            List<String> statuses
    );
}