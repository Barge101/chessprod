package com.chessprod.backend.repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import com.chessprod.backend.entity.AttendanceRecord;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {

    List<AttendanceRecord> findAllByBatchIdAndAttendanceDate(Long batchId, LocalDate attendanceDate);

    boolean existsByBatchIdAndAttendanceDate(Long batchId, LocalDate attendanceDate);

    @Transactional
    void deleteAllByBatchId(Long batchId);

    Page<AttendanceRecord> findAllByStudentIdOrderByAttendanceDateDesc(
            Long studentId,
            Pageable pageable);

    long countByStudentId(Long studentId);

    long countByStudentIdAndPresent(Long studentId, boolean present);

    long countByAttendanceDateGreaterThanEqualAndAttendanceDateLessThan(
            LocalDate from,
            LocalDate to);

    long countByAttendanceDateGreaterThanEqualAndAttendanceDateLessThanAndPresentTrue(
            LocalDate from,
            LocalDate to);
}
