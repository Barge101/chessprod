package com.chessprod.backend.dto;

import java.util.List;

import com.chessprod.backend.entity.BatchType;

import lombok.Builder;

@Builder
public record BatchResponse(
        Long id,
        String name,
        BatchType type,
        String timeSlot,
        Integer studentLimit,
        Integer monthlyFeeInr,
        Long coachId,
        String coachName,
        Integer studentCount,
        List<BatchStudentResponse> students) {
}
