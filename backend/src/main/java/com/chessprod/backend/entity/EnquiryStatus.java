package com.chessprod.backend.entity;

public enum EnquiryStatus {
    NEW,
    IN_PROGRESS,
    ENROLLED,
    REJECTED,
    @Deprecated CONTACTED,
    @Deprecated CONVERTED,
    @Deprecated CLOSED
    ;

    public EnquiryStatus normalize() {
        return switch (this) {
            case CONTACTED, CONVERTED -> IN_PROGRESS;
            case CLOSED -> REJECTED;
            default -> this;
        };
    }
}
