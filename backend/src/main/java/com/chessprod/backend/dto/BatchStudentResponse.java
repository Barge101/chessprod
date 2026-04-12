package com.chessprod.backend.dto;

import lombok.Builder;

@Builder
public record BatchStudentResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        ChessComProfile chessComProfile) {
}
