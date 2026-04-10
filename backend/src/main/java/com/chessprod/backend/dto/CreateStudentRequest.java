package com.chessprod.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateStudentRequest(
        @NotBlank(message = "First name is required")
        @Size(max = 50, message = "First name can be at most 50 characters")
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 50, message = "Last name can be at most 50 characters")
        String lastName,

        @NotBlank(message = "Email is required")
        @Email(message = "Enter a valid email")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        String password,

        @NotNull(message = "Age is required")
        @Min(value = 4, message = "Age must be at least 4")
        Integer age,

        @Size(max = 20, message = "Phone number can be at most 20 characters")
        String phoneNumber,

        @Size(max = 255, message = "Address can be at most 255 characters")
        String address,

        @Size(max = 100, message = "Parent name can be at most 100 characters")
        String parentName,

        @Size(max = 20, message = "Parent contact can be at most 20 characters")
        String parentContact) {
}
