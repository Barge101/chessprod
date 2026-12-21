package com.chessprod.backend.dto;

import java.util.List;

import lombok.Builder;

@Builder
public record StudentAttendanceOverviewResponse(
        StudentAttendanceSummaryResponse summary,
        int page,
        int size,
        long totalElements,
        int totalPages,
        boolean last,
        List<StudentAttendanceHistoryResponse> history) {
}