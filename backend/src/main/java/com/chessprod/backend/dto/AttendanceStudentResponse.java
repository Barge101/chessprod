package com.chessprod.backend.dto;

import lombok.Builder;

@Builder
public record AttendanceStudentResponse(
        Long studentId,
        String firstName,
        String lastName,
        String email,
        ChessComProfile chessComProfile,
        boolean present) {
}
