package com.chessprod.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chessprod.backend.entity.Role;
import com.chessprod.backend.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByChessComUsername(String chessComUsername);

    List<User> findAllByRoleOrderByFirstNameAscLastNameAsc(Role role);

    List<User> findAllByBatchIdOrderByFirstNameAscLastNameAsc(Long batchId);

    List<User> findAllByBatchId(Long batchId);

    long countByRole(com.chessprod.backend.entity.Role role);

    long countByRoleAndEnabledTrueAndStatus(
            com.chessprod.backend.entity.Role role,
            String status);

    long countByRoleAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
            com.chessprod.backend.entity.Role role,
            java.time.LocalDateTime from,
            java.time.LocalDateTime to);
}
