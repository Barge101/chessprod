package com.chessprod.backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.chessprod.backend.dto.CreateEnquiryRequest;
import com.chessprod.backend.dto.EnquiryResponse;
import com.chessprod.backend.dto.UpdateEnquiryStatusRequest;
import com.chessprod.backend.service.EnquiryService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
public class EnquiryController {

    private final EnquiryService enquiryService;

    @PostMapping("/api/enquiries")
    public ResponseEntity<EnquiryResponse> create(@Valid @RequestBody CreateEnquiryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(enquiryService.create(request));
    }

    @GetMapping("/api/admin/enquiries")
    public List<EnquiryResponse> getAllForAdmin() {
        return enquiryService.getAll();
    }

    @PatchMapping("/api/admin/enquiries/{enquiryId}/status")
    public EnquiryResponse updateStatus(
            @PathVariable Long enquiryId,
            @Valid @RequestBody UpdateEnquiryStatusRequest request) {
        return enquiryService.updateStatus(enquiryId, request.status());
    }
}
