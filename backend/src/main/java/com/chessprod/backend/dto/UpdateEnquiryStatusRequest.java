package com.chessprod.backend.dto;

import com.chessprod.backend.entity.EnquiryStatus;

import jakarta.validation.constraints.NotNull;

public record UpdateEnquiryStatusRequest(
        @NotNull(message = "Enquiry status is required")
        EnquiryStatus status) {
}
