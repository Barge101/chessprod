package com.chessprod.backend.dto;

import java.time.LocalDateTime;

import com.chessprod.backend.entity.EnquiryStatus;

import lombok.Builder;

@Builder
public record EnquiryResponse(
        Long id,
        String studentName,
        String whatsappNumber,
        String message,
        EnquiryStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {
}
