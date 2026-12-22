package com.chessprod.backend.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chessprod.backend.dto.AdminDashboardResponse;
import com.chessprod.backend.entity.EnquiryStatus;
import com.chessprod.backend.entity.Role;
import com.chessprod.backend.entity.StudentPaymentStatus;
import com.chessprod.backend.repository.AttendanceRecordRepository;
import com.chessprod.backend.repository.BatchRepository;
import com.chessprod.backend.repository.EnquiryRepository;
import com.chessprod.backend.repository.StudentPaymentRepository;
import com.chessprod.backend.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private static final List<StudentPaymentStatus> OWED_STATUSES = List.of(StudentPaymentStatus.PENDING,
            StudentPaymentStatus.IN_REVIEW);

    private final UserRepository userRepository;
    private final BatchRepository batchRepository;
    private final StudentPaymentRepository studentPaymentRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final EnquiryRepository enquiryRepository;

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard() {
        YearMonth currentMonth = YearMonth.now();
        LocalDateTime currentMonthStart = currentMonth.atDay(1).atStartOfDay();
        LocalDateTime nextMonthStart = currentMonth.plusMonths(1).atDay(1).atStartOfDay();

        List<AdminDashboardResponse.MonthlyMetric> metrics = new ArrayList<>();
        DateTimeFormatter labelFormat = DateTimeFormatter.ofPattern("MMM yy");

        // Six months including the current month.
        for (int offset = 5; offset >= 0; offset--) {
            YearMonth month = currentMonth.minusMonths(offset);
            LocalDateTime from = month.atDay(1).atStartOfDay();
            LocalDateTime to = month.plusMonths(1).atDay(1).atStartOfDay();
            LocalDate fromDate = month.atDay(1);
            LocalDate toDate = month.plusMonths(1).atDay(1);

            long newStudents = userRepository.countByRoleAndCreatedAtGreaterThanEqualAndCreatedAtLessThan(
                    Role.STUDENT, from, to);

            long revenue = studentPaymentRepository.sumPaidBetween(
                    StudentPaymentStatus.PAID, from, to);

            long attendanceCount = attendanceRecordRepository
                    .countByAttendanceDateGreaterThanEqualAndAttendanceDateLessThan(
                            fromDate, toDate);

            long presentCount = attendanceRecordRepository
                    .countByAttendanceDateGreaterThanEqualAndAttendanceDateLessThanAndPresentTrue(
                            fromDate, toDate);

            double attendanceRate = attendanceCount == 0
                    ? 0
                    : Math.round(presentCount * 10000.0 / attendanceCount) / 100.0;

            metrics.add(new AdminDashboardResponse.MonthlyMetric(
                    month.format(labelFormat),
                    newStudents,
                    revenue,
                    attendanceRate));
        }

        return new AdminDashboardResponse(
                userRepository.countByRole(Role.STUDENT),
                userRepository.countByRoleAndEnabledTrueAndStatus(Role.STUDENT, "ACTIVE"),
                batchRepository.count(),
                userRepository.countByRole(Role.COACH),
                studentPaymentRepository.sumPaidBetween(
                        StudentPaymentStatus.PAID,
                        currentMonthStart,
                        nextMonthStart),
                studentPaymentRepository.countByStatusIn(OWED_STATUSES),
                studentPaymentRepository.sumAmountInPaiseByStatuses(OWED_STATUSES),
                enquiryRepository.countByStatusIn(
                        List.of(EnquiryStatus.NEW, EnquiryStatus.CONTACTED)),
                metrics);
    }
}