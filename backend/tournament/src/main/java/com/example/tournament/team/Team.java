package com.example.tournament.team;

import com.example.tournament.tournament.entity.TournamentEntity;
import com.example.tournament.user.entity.UserEntity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "teams")
public class Team {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false)
    private int capacity = 8;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by_email", referencedColumnName = "email", nullable = false)
    @JsonIgnore
    private UserEntity createdBy;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tournament_id", nullable = false)
    @JsonIgnore
    private TournamentEntity tournament;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
            name = "team_members",
            joinColumns = @JoinColumn(name = "team_id")
    )
    @Column(name = "member_email", nullable = false)
    private Set<String> memberEmails = new LinkedHashSet<>();

    public Team() {
    }

    public Team(String name, UserEntity createdBy) {
        this.name = name;
        this.createdBy = createdBy;
    }

    public UUID getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public int getCapacity() {
        return capacity;
    }

    public void setCapacity(int capacity) {
        this.capacity = capacity;
    }

    @JsonIgnore
    public UserEntity getCreatedBy() {
        return createdBy;
    }

    public void setCreatedBy(UserEntity createdBy) {
        this.createdBy = createdBy;
    }

    public String getOwnerEmail() {
        return createdBy == null ? null : createdBy.getEmail();
    }

    @JsonIgnore
    public TournamentEntity getTournament() {
        return tournament;
    }

    public void setTournament(TournamentEntity tournament) {
        this.tournament = tournament;
    }

    public UUID getTournamentId() {
        return tournament == null ? null : tournament.getId();
    }

    public Set<String> getMemberEmails() {
        return memberEmails;
    }

    public void setMemberEmails(Set<String> memberEmails) {
        this.memberEmails = memberEmails;
    }
}