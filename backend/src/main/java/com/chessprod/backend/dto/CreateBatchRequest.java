package com.chessprod.backend.dto;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import com.chessprod.backend.entity.BatchType;

public record CreateBatchRequest(
        @NotBlank(message = "Batch name is required")
        @Size(max = 100, message = "Batch name can be at most 100 characters")
        String name,

        @NotNull(message = "Batch type is required")
        BatchType type,

        @NotBlank(message = "Time slot is required")
        @Size(max = 80, message = "Time slot can be at most 80 characters")
        String timeSlot,

        @Positive(message = "Student limit must be greater than zero")
        Integer studentLimit,

        @NotNull(message = "Monthly fee is required")
        @Positive(message = "Monthly fee must be greater than zero")
        Integer monthlyFeeInr,

        Long coachId,

        @NotNull(message = "Student list is required")
        List<Long> studentIds) {
}
