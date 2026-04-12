package com.chessprod.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MarkStudentPaymentPaidRequest(
        @NotBlank(message = "Comment is required")
        @Size(max = 500, message = "Comment must be 500 characters or fewer")
        String comment) {
}
