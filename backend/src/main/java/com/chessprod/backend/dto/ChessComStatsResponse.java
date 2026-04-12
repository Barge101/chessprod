package com.chessprod.backend.dto;

import java.util.List;

import lombok.Builder;

@Builder
public record ChessComStatsResponse(
        String username,
        List<ChessComCategoryStats> categories) {
}
