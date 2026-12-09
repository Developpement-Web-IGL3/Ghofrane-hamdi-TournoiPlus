package com.example.tournament.follow.entity;

import com.example.tournament.tournament.entity.TournamentEntity;
import com.example.tournament.user.entity.UserEntity;
import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "tournament_follows", uniqueConstraints =
        @UniqueConstraint(name = "uk_follow_user_tournament", columnNames = {"user_email", "tournament_id"}))
public class FollowEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_email", referencedColumnName = "email", nullable = false)
    private UserEntity user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tournament_id", nullable = false)
    private TournamentEntity tournament;

    protected FollowEntity() {}

    public FollowEntity(UserEntity user, TournamentEntity tournament) {
        this.user = user;
        this.tournament = tournament;
    }

    public UUID getId() { return id; }
    public UserEntity getUser() { return user; }
    public TournamentEntity getTournament() { return tournament; }
    public UUID getTournamentId() { return tournament.getId(); }
}
