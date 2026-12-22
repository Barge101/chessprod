package com.chessprod.backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chessprod.backend.entity.Enquiry;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findAllByOrderByCreatedAtDesc();
}
