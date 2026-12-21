package com.chessprod.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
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

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^\\d{10}$", message = "Phone number must be exactly 10 digits")
        String phoneNumber,

        @Pattern(regexp = "^$|^\\d{10}$", message = "Alternate mobile number must be exactly 10 digits")
        String alternatePhoneNumber,

        @NotBlank(message = "Address is required")
        @Size(max = 255, message = "Address can be at most 255 characters")
        String address,

        @NotBlank(message = "Parent name is required")
        @Size(max = 100, message = "Parent name can be at most 100 characters")
        String parentName,

        @NotBlank(message = "Parent contact is required")
        @Pattern(regexp = "^\\d{10}$", message = "Parent contact must be exactly 10 digits")
        String parentContact,

        @NotBlank(message = "Chess.com username is required")
        @Size(max = 50, message = "Chess.com username can be at most 50 characters")
        String chessComUsername) {
}
