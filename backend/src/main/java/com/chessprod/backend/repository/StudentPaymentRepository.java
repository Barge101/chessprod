package com.chessprod.backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chessprod.backend.entity.StudentPayment;
import com.chessprod.backend.entity.StudentPaymentStatus;
import com.chessprod.backend.entity.User;

public interface StudentPaymentRepository extends JpaRepository<StudentPayment, Long> {

    List<StudentPayment> findAllByStudentOrderByCreatedAtDesc(User student);

    List<StudentPayment> findAllByStudentAndStatusOrderByDueDateAsc(User student, StudentPaymentStatus status);

    Optional<StudentPayment> findByIdAndStudent(Long id, User student);

    Optional<StudentPayment> findByStudentAndMonthKey(User student, String monthKey);

    boolean existsByStudent(User student);
}
