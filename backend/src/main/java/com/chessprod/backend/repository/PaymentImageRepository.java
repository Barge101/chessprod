package com.chessprod.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.chessprod.backend.entity.PaymentImage;

public interface PaymentImageRepository extends JpaRepository<PaymentImage, String> {
}
