package com.chessprod.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chessprod.backend.entity.Batch;

public interface BatchRepository extends JpaRepository<Batch, Long> {

    boolean existsByName(String name);

    List<Batch> findAllByOrderByNameAsc();

    List<Batch> findAllByCoachIdOrderByNameAsc(Long coachId);

    long count();
}
