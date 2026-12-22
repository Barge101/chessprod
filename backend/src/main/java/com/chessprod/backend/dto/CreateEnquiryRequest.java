package com.chessprod.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CreateEnquiryRequest(
        @NotBlank(message = "Student name is required")
        @Size(max = 100, message = "Student name can be at most 100 characters")
        String studentName,

        @NotBlank(message = "WhatsApp number is required")
        @Pattern(regexp = "^\\d{10}$", message = "WhatsApp number must be exactly 10 digits")
        String whatsappNumber,

        @NotBlank(message = "Enquiry message is required")
        @Size(max = 2000, message = "Enquiry message can be at most 2000 characters")
        String message) {
}
