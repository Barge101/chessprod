package com.chessprod.backend.dto;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record SaveAttendanceRequest(
        @NotNull(message = "Please select a batch")
        Long batchId,

        @NotBlank(message = "Please select a date")
        String attendanceDate,

        @NotEmpty(message = "Attendance requires at least one student")
        List<@Valid AttendanceStudentStatusRequest> students) {
}
