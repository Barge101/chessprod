package com.chessprod.backend.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Collection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.chessprod.backend.entity.StudentPayment;
import com.chessprod.backend.entity.StudentPaymentStatus;
import com.chessprod.backend.entity.User;

public interface StudentPaymentRepository extends JpaRepository<StudentPayment, Long> {

    List<StudentPayment> findAllByStudentOrderByCreatedAtDesc(User student);

    List<StudentPayment> findAllByStudentAndStatusOrderByDueDateAsc(User student, StudentPaymentStatus status);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    Optional<StudentPayment> findLockedById(Long id);

    List<StudentPayment> findAllByStatusOrderByUpdatedAtAsc(StudentPaymentStatus status);

    Optional<StudentPayment> findByStudentAndMonthKey(User student, String monthKey);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    Optional<StudentPayment> findLockedByStudentAndMonthKey(User student, String monthKey);

    boolean existsByStudent(User student);

    long countByStatusIn(Collection<StudentPaymentStatus> statuses);

    @Query("""
            select coalesce(sum(p.amountInPaise), 0)
            from StudentPayment p
            where p.status in :statuses
            """)
    Long sumAmountInPaiseByStatuses(
            @Param("statuses") Collection<StudentPaymentStatus> statuses);

    @Query("""
            select coalesce(sum(p.amountInPaise), 0)
            from StudentPayment p
            where p.status = :status
              and p.paidAt >= :from
              and p.paidAt < :to
            """)
    Long sumPaidBetween(
            @Param("status") StudentPaymentStatus status,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);
}
