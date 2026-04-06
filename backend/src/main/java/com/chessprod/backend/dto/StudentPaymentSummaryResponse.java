package com.chessprod.backend.dto;

import java.time.LocalDate;

import lombok.Builder;

@Builder
public record StudentPaymentSummaryResponse(
        int totalPaidInPaise,
        int pendingInPaise,
        LocalDate nextDueDate) {
}
