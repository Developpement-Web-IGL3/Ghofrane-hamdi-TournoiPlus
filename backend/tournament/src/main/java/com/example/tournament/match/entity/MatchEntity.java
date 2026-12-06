package com.example.tournament.match.entity;

import com.example.tournament.team.Team;
import com.example.tournament.tournament.entity.TournamentEntity;
import com.example.tournament.user.entity.UserEntity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "matches")
public class MatchEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "tournament_id", nullable = false)
    @JsonIgnore
    private TournamentEntity tournament;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "home_team_id", nullable = false)
    @JsonIgnore
    private Team homeTeam;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "away_team_id", nullable = false)
    @JsonIgnore
    private Team awayTeam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "referee_email", referencedColumnName = "email")
    @JsonIgnore
    private UserEntity referee;

    @Column(name = "start_at", nullable = false)
    private LocalDateTime startAt;

    @Column(name = "end_at", nullable = false)
    private LocalDateTime endAt;

    @Column(nullable = false)
    private String location;

    private Integer homeScore;
    private Integer awayScore;

    @ElementCollection
    @CollectionTable(name = "match_player_points", joinColumns = @JoinColumn(name = "match_id"))
    @MapKeyColumn(name = "player_email")
    @Column(name = "points")
    private Map<String, Integer> playerPoints = new HashMap<>();

    public MatchEntity() {
    }

    public UUID getId() { return id; }

    @JsonIgnore
    public TournamentEntity getTournament() { return tournament; }
    public void setTournament(TournamentEntity tournament) { this.tournament = tournament; }
    public UUID getTournamentId() { return tournament == null ? null : tournament.getId(); }
    public String getTournamentName() { return tournament == null ? null : tournament.getName(); }
    public String getOwnerEmail() { return tournament == null ? null : tournament.getOwnerEmail(); }

    @JsonIgnore
    public Team getHomeTeam() { return homeTeam; }
    public void setHomeTeam(Team homeTeam) { this.homeTeam = homeTeam; }
    public UUID getHomeTeamId() { return homeTeam == null ? null : homeTeam.getId(); }
    public String getHomeTeamName() { return homeTeam == null ? null : homeTeam.getName(); }

    @JsonIgnore
    public Team getAwayTeam() { return awayTeam; }
    public void setAwayTeam(Team awayTeam) { this.awayTeam = awayTeam; }
    public UUID getAwayTeamId() { return awayTeam == null ? null : awayTeam.getId(); }
    public String getAwayTeamName() { return awayTeam == null ? null : awayTeam.getName(); }

    @JsonIgnore
    public UserEntity getReferee() { return referee; }
    public void setReferee(UserEntity referee) { this.referee = referee; }
    public String getRefereeEmail() { return referee == null ? null : referee.getEmail(); }

    public LocalDateTime getStartAt() { return startAt; }
    public void setStartAt(LocalDateTime startAt) { this.startAt = startAt; }

    public LocalDateTime getEndAt() { return endAt; }
    public void setEndAt(LocalDateTime endAt) { this.endAt = endAt; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public Integer getHomeScore() { return homeScore; }
    public void setHomeScore(Integer homeScore) { this.homeScore = homeScore; }

    public Integer getAwayScore() { return awayScore; }
    public void setAwayScore(Integer awayScore) { this.awayScore = awayScore; }

    public Map<String, Integer> getPlayerPoints() { return playerPoints; }
    public void setPlayerPoints(Map<String, Integer> playerPoints) {
        this.playerPoints = playerPoints == null ? new HashMap<>() : playerPoints;
    }
}