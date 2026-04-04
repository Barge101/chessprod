package com.chessprod.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "First name is required")
        @Size(max = 50, message = "First name can be at most 50 characters")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 50, message = "Last name can be at most 50 characters")
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email")
        String email,

        @Size(max = 20, message = "Phone number can be at most 20 characters")
        String phoneNumber) {
}
