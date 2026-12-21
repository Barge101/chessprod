package com.chessprod.backend.dto;

import java.time.LocalDate;

import lombok.Builder;

@Builder
public record StudentAttendanceHistoryResponse(
        Long id,
        LocalDate attendanceDate,
        boolean present,
        String batchName,
        String markedByName) {
}