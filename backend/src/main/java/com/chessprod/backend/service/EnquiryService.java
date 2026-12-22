package com.chessprod.backend.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.chessprod.backend.dto.CreateEnquiryRequest;
import com.chessprod.backend.dto.EnquiryResponse;
import com.chessprod.backend.entity.Enquiry;
import com.chessprod.backend.entity.EnquiryStatus;
import com.chessprod.backend.repository.EnquiryRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EnquiryService {

    private final EnquiryRepository enquiryRepository;

    public EnquiryResponse create(CreateEnquiryRequest request) {
        Enquiry enquiry = Enquiry.builder()
                .studentName(request.studentName().trim())
                .whatsappNumber(request.whatsappNumber().trim())
                .age(request.age())
                .address(request.address().trim())
                .message(request.message().trim())
                .status(EnquiryStatus.NEW)
                .build();
        return toResponse(enquiryRepository.save(enquiry));
    }

    public List<EnquiryResponse> getAll() {
        return enquiryRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public EnquiryResponse updateStatus(Long enquiryId, EnquiryStatus status) {
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new IllegalArgumentException("Enquiry not found"));
        enquiry.setStatus(status);
        return toResponse(enquiryRepository.save(enquiry));
    }

    private EnquiryResponse toResponse(Enquiry enquiry) {
        return EnquiryResponse.builder()
                .id(enquiry.getId())
                .studentName(enquiry.getStudentName())
                .whatsappNumber(enquiry.getWhatsappNumber())
                .age(enquiry.getAge())
                .address(enquiry.getAddress())
                .message(enquiry.getMessage())
                .status(enquiry.getStatus() == null ? EnquiryStatus.NEW : enquiry.getStatus().normalize())
                .createdAt(enquiry.getCreatedAt())
                .updatedAt(enquiry.getUpdatedAt())
                .build();
    }
}
