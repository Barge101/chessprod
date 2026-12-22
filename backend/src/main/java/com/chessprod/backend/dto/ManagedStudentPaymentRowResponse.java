package com.chessprod.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.chessprod.backend.entity.PaymentMethod;
import com.chessprod.backend.entity.StudentPaymentStatus;

import lombok.Builder;

@Builder
public record ManagedStudentPaymentRowResponse(
        Long paymentId,
        String paymentCode,
        String proofId,
        String description,
        Long studentId,
        String studentName,
        int amountInPaise,
        String currency,
        StudentPaymentStatus status,
        PaymentMethod method,
        String adminComment,
        LocalDate dueDate,
        LocalDateTime paidAt,
        LocalDateTime createdAt) {
}
