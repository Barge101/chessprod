package com.chessprod.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateBatchRequest(
        @NotBlank(message = "Batch name is required")
        @Size(max = 100, message = "Batch name can be at most 100 characters")
        String name,

        @NotNull(message = "Coach id is required")
        Long coachId) {
}
