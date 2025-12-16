package com.example.backend.repository;

import java.util.List;
import java.util.Optional;

import com.example.backend.models.ERole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.backend.models.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
  Optional<User> findByUsername(String username);

  Boolean existsByUsername(String username);

  Boolean existsByEmail(String email);

  List<User> findBySpeciality(String speciality);

  @Query("SELECT u FROM User u JOIN u.roles r WHERE r.name = :roleName")
  List<User> findUsersByRoleName(@Param("roleName") ERole roleName);
}
