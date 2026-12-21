package com.chessprod.backend.service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.chessprod.backend.dto.AttendanceResponse;
import com.chessprod.backend.dto.AttendanceStudentResponse;
import com.chessprod.backend.dto.AttendanceStudentStatusRequest;
import com.chessprod.backend.dto.ChessComProfile;
import com.chessprod.backend.dto.SaveAttendanceRequest;
import com.chessprod.backend.dto.StudentAttendanceHistoryResponse;
import com.chessprod.backend.dto.StudentAttendanceOverviewResponse;
import com.chessprod.backend.dto.StudentAttendanceSummaryResponse;
import com.chessprod.backend.entity.AttendanceRecord;
import com.chessprod.backend.entity.Batch;
import com.chessprod.backend.entity.Role;
import com.chessprod.backend.entity.User;
import com.chessprod.backend.repository.AttendanceRecordRepository;
import com.chessprod.backend.repository.BatchRepository;
import com.chessprod.backend.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRecordRepository attendanceRecordRepository;
    private final BatchRepository batchRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public AttendanceResponse getAttendanceForCoach(String coachEmail, Long batchId, String attendanceDateValue) {
        User coach = getCoachByEmail(coachEmail);
        Batch batch = getBatchForCoach(coach, batchId);
        LocalDate attendanceDate = parseAndValidateDate(attendanceDateValue);

        List<User> students = userRepository.findAllByBatchIdOrderByFirstNameAscLastNameAsc(batch.getId());
        List<AttendanceRecord> savedRecords = attendanceRecordRepository.findAllByBatchIdAndAttendanceDate(
                batch.getId(),
                attendanceDate);
        Map<Long, AttendanceRecord> recordByStudentId = savedRecords.stream()
                .collect(Collectors.toMap(record -> record.getStudent().getId(), Function.identity()));

        boolean saved = !savedRecords.isEmpty();
        boolean locked = saved && attendanceDate.isBefore(LocalDate.now());

        return AttendanceResponse.builder()
                .batchId(batch.getId())
                .batchName(batch.getName())
                .attendanceDate(attendanceDate.toString())
                .saved(saved)
                .locked(locked)
                .students(students.stream()
                        .map(student -> AttendanceStudentResponse.builder()
                                .studentId(student.getId())
                                .firstName(student.getFirstName())
                                .lastName(student.getLastName())
                                .email(student.getEmail())
                                .chessComProfile(buildChessComProfile(student))
                                .present(recordByStudentId.get(student.getId()) != null
                                        && recordByStudentId.get(student.getId()).isPresent())
                                .build())
                        .toList())
                .build();
    }

    @Transactional
    public AttendanceResponse saveAttendanceForCoach(String coachEmail, SaveAttendanceRequest request) {
        User coach = getCoachByEmail(coachEmail);
        Batch batch = getBatchForCoach(coach, request.batchId());
        LocalDate attendanceDate = parseAndValidateDate(request.attendanceDate());

        List<User> batchStudents = userRepository.findAllByBatchIdOrderByFirstNameAscLastNameAsc(batch.getId());
        if (batchStudents.isEmpty()) {
            throw new IllegalArgumentException("This batch has no students to mark attendance for");
        }

        Map<Long, User> batchStudentsById = batchStudents.stream()
                .collect(Collectors.toMap(User::getId, Function.identity()));
        Map<Long, Boolean> requestedStatuses = new HashMap<>();

        for (AttendanceStudentStatusRequest studentRequest : request.students()) {
            User student = batchStudentsById.get(studentRequest.studentId());
            if (student == null) {
                throw new IllegalArgumentException("Attendance can only be saved for students in the selected batch");
            }

            if (requestedStatuses.put(studentRequest.studentId(), studentRequest.present()) != null) {
                throw new IllegalArgumentException("A student can only appear once in the attendance list");
            }
        }

        if (requestedStatuses.size() != batchStudents.size()) {
            throw new IllegalArgumentException("Attendance must include every student in the selected batch");
        }

        List<AttendanceRecord> existingRecords = attendanceRecordRepository.findAllByBatchIdAndAttendanceDate(
                batch.getId(),
                attendanceDate);
        if (!existingRecords.isEmpty() && attendanceDate.isBefore(LocalDate.now())) {
            throw new IllegalStateException("Past attendance that is already marked cannot be edited");
        }

        if (existingRecords.isEmpty()) {
            List<AttendanceRecord> newRecords = batchStudents.stream()
                    .map(student -> AttendanceRecord.builder()
                            .batch(batch)
                            .student(student)
                            .markedBy(coach)
                            .attendanceDate(attendanceDate)
                            .present(Boolean.TRUE.equals(requestedStatuses.get(student.getId())))
                            .build())
                    .toList();
            attendanceRecordRepository.saveAll(newRecords);
        } else {
            for (AttendanceRecord record : existingRecords) {
                Boolean present = requestedStatuses.get(record.getStudent().getId());
                record.setPresent(Boolean.TRUE.equals(present));
                record.setMarkedBy(coach);
            }
            attendanceRecordRepository.saveAll(existingRecords);
        }

        return getAttendanceForCoach(coachEmail, batch.getId(), attendanceDate.toString());
    }

    @Transactional(readOnly = true)
    public StudentAttendanceOverviewResponse getAttendanceForStudent(
            String email,
            int page,
            int size) {

        User student = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (student.getRole() != Role.STUDENT) {
            throw new IllegalArgumentException("The current user is not a student");
        }

        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);

        Page<AttendanceRecord> records = attendanceRecordRepository.findAllByStudentIdOrderByAttendanceDateDesc(
                student.getId(),
                PageRequest.of(
                        safePage,
                        safeSize,
                        Sort.by("attendanceDate").descending()));

        long total = attendanceRecordRepository.countByStudentId(student.getId());
        long present = attendanceRecordRepository
                .countByStudentIdAndPresent(student.getId(), true);
        long absent = total - present;
        double percentage = total == 0
                ? 0
                : Math.round((present * 10000.0 / total)) / 100.0;

        StudentAttendanceSummaryResponse summary = StudentAttendanceSummaryResponse.builder()
                .totalClasses(total)
                .presentCount(present)
                .absentCount(absent)
                .percentage(percentage)
                .build();

        List<StudentAttendanceHistoryResponse> history = records.stream()
                .map(record -> StudentAttendanceHistoryResponse.builder()
                        .id(record.getId())
                        .attendanceDate(record.getAttendanceDate())
                        .present(record.isPresent())
                        .batchName(record.getBatch().getName())
                        .markedByName(record.getMarkedBy().getFirstName()
                                + " "
                                + record.getMarkedBy().getLastName())
                        .build())
                .toList();

        return StudentAttendanceOverviewResponse.builder()
                .summary(summary)
                .page(records.getNumber())
                .size(records.getSize())
                .totalElements(records.getTotalElements())
                .totalPages(records.getTotalPages())
                .last(records.isLast())
                .history(history)
                .build();
    }

    private User getCoachByEmail(String coachEmail) {
        User coach = userRepository.findByEmail(coachEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (coach.getRole() != Role.COACH) {
            throw new IllegalArgumentException("Selected user is not a coach");
        }
        return coach;
    }

    private ChessComProfile buildChessComProfile(User user) {
        if (user.getChessComUsername() == null) {
            return null;
        }

        return new ChessComProfile(
                null,
                user.getChessComUsername(),
                user.getChessComUrl(),
                user.getChessComAvatar(),
                user.getChessComTitle(),
                user.getChessComName(),
                user.getChessComLocation(),
                user.getChessComCountry(),
                user.getChessComFollowers(),
                user.getChessComJoinedAt(),
                user.getChessComLastOnlineAt(),
                user.getChessComStatus(),
                user.getChessComLeague(),
                user.getChessComStreamer(),
                user.getChessComVerified());
    }

    private Batch getBatchForCoach(User coach, Long batchId) {
        Batch batch = batchRepository.findById(batchId)
                .orElseThrow(() -> new IllegalArgumentException("Batch not found"));
        if (batch.getCoach() == null || !batch.getCoach().getId().equals(coach.getId())) {
            throw new IllegalStateException("You can only access attendance for your own batches");
        }
        return batch;
    }

    private LocalDate parseAndValidateDate(String attendanceDateValue) {
        LocalDate attendanceDate;
        try {
            attendanceDate = LocalDate.parse(attendanceDateValue);
        } catch (Exception exception) {
            throw new IllegalArgumentException("Attendance date must be valid");
        }

        if (attendanceDate.isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("Attendance cannot be marked for a future date");
        }

        return attendanceDate;
    }
}
