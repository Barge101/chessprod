package com.chessprod.backend.dto;

import com.chessprod.backend.entity.Role;

import lombok.Builder;

@Builder
public record UserProfileResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        Role role,
        String status,
        Boolean enabled,
        String phoneNumber,
        String alternatePhoneNumber,
        Integer age,
        String address,
        String parentName,
        String parentContact,
        ChessComProfile chessComProfile,
        Long batchId,
        String batchName,
        Long coachId,
        String coachName) {
}
