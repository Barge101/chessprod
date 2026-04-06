package com.chessprod.backend.dto;

import lombok.Builder;

@Builder
public record CreateStudentPaymentOrderResponse(
        Long paymentId,
        String razorpayOrderId,
        String keyId,
        int amountInPaise,
        String currency,
        String studentName,
        String studentEmail,
        String description) {
}
