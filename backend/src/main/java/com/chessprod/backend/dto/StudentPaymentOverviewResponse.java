package com.chessprod.backend.dto;

import java.util.List;

import lombok.Builder;

@Builder
public record StudentPaymentOverviewResponse(
        StudentPaymentSummaryResponse summary,
        List<StudentPaymentItemResponse> pendingPayments,
        List<StudentPaymentItemResponse> paymentHistory) {
}
