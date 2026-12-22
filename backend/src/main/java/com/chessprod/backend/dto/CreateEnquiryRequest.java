package com.chessprod.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record CreateEnquiryRequest(
        @NotBlank(message = "Student name is required")
        @Size(max = 100, message = "Student name can be at most 100 characters")
        String studentName,

        @NotBlank(message = "WhatsApp number is required")
        @Pattern(regexp = "^\\d{10}$", message = "WhatsApp number must be exactly 10 digits")
        String whatsappNumber,

        @NotNull(message = "Age is required")
        @Min(value = 1, message = "Age must be at least 1")
        @Max(value = 120, message = "Age can be at most 120")
        Integer age,

        @NotBlank(message = "Address is required")
        @Size(max = 500, message = "Address can be at most 500 characters")
        String address,

        @NotBlank(message = "Enquiry message is required")
        @Size(max = 2000, message = "Enquiry message can be at most 2000 characters")
        String message) {
}
