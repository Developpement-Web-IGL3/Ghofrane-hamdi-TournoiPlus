package com.example.tournament.user.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.tournament.user.entity.UserEntity;
import java.util.List;

public interface UserRepository extends JpaRepository<UserEntity, String> {
    List<UserEntity> findByRoleIgnoreCaseOrderByNameAsc(String role);
}
