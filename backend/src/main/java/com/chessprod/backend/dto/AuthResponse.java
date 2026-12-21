package com.chessprod.backend.dto;

import com.chessprod.backend.entity.Role;

import lombok.Builder;

@Builder
public record AuthResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        Role role,
        String phoneNumber,
        String alternatePhoneNumber,
        String token,
        String message) {
}
