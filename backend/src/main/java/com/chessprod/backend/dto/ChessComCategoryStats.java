package com.chessprod.backend.dto;

import lombok.Builder;

@Builder
public record ChessComCategoryStats(
        String key,
        String label,
        Integer rating,
        Integer games,
        Integer wins,
        Integer losses,
        Integer draws,
        Integer bestRating) {
}
