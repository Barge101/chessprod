package com.chessprod.backend.dto;

import java.util.List;

import lombok.Builder;

@Builder
public record AttendanceResponse(
        Long batchId,
        String batchName,
        String attendanceDate,
        boolean saved,
        boolean locked,
        List<AttendanceStudentResponse> students) {
}
