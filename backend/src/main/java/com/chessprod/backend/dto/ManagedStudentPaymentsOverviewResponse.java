package com.chessprod.backend.dto;

import java.util.List;

import lombok.Builder;

@Builder
public record ManagedStudentPaymentsOverviewResponse(
        String monthKey,
        int totalCollectedInPaise,
        int pendingInPaise,
        List<ManagedStudentPaymentBatchResponse> batches) {
}
