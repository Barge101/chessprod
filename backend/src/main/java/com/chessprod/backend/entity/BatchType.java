package com.chessprod.backend.entity;

public enum BatchType {
    ONLINE_GROUP,
    ONLINE_PERSONAL,
    OFFLINE_GROUP,
    OFFLINE_PERSONAL;

    public boolean isGroup() {
        return this == ONLINE_GROUP || this == OFFLINE_GROUP;
    }
}
