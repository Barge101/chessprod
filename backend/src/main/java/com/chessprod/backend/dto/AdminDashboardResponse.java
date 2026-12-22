package com.chessprod.backend.dto;

import java.util.List;

public record AdminDashboardResponse(
        long totalStudents,
        long activeStudents,
        long batchCount,
        long coachCount,
        long paidThisMonthInPaise,
        long pendingPaymentCount,
        long pendingPaymentAmountInPaise,
        long openEnquiryCount,
        List<MonthlyMetric> monthlyMetrics) {

    public record MonthlyMetric(
            String month,
            long newStudents,
            long revenueInPaise,
            double attendanceRate) {
    }
}