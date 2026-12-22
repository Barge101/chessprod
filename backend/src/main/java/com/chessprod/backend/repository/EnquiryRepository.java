package com.chessprod.backend.repository;

import java.util.List;
import java.util.Collection;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chessprod.backend.entity.Enquiry;
import com.chessprod.backend.entity.EnquiryStatus;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    List<Enquiry> findAllByOrderByCreatedAtDesc();

    long countByStatusIn(Collection<EnquiryStatus> statuses);
}
