package com.example.tournament.user.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.tournament.user.entity.UserEntity;

public interface UserRepository extends JpaRepository<UserEntity, String> {
}