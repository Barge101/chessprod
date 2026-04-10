package com.chessprod.backend.dto;

import jakarta.validation.constraints.NotNull;

public record AttendanceStudentStatusRequest(
        @NotNull(message = "Student id is required")
        Long studentId,

        @NotNull(message = "Attendance status is required")
        Boolean present) {
}
