package com.chessprod.backend.dto;

import lombok.Builder;

@Builder
public record StudentAttendanceSummaryResponse(
        long totalClasses,
        long presentCount,
        long absentCount,
        double percentage) {
}