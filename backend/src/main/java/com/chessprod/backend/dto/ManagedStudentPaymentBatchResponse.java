package com.chessprod.backend.dto;

import java.util.List;

import lombok.Builder;

@Builder
public record ManagedStudentPaymentBatchResponse(
        Long batchId,
        String batchName,
        String coachName,
        String schedule,
        List<ManagedStudentPaymentRowResponse> payments) {
}
