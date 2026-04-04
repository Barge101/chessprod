package com.chessprod.backend.dto;

import lombok.Builder;

@Builder
public record BatchResponse(
        Long id,
        String name,
        Long coachId,
        String coachName) {
}
