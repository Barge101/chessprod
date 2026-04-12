package com.chessprod.backend.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record ChessComProfile(
        @JsonProperty("player_id")
        Long playerId,

        String username,
        String url,
        String avatar,
        String title,
        String name,
        String location,
        String country,
        Integer followers,

        @JsonProperty("joined")
        Long joinedAt,

        @JsonProperty("last_online")
        Long lastOnlineAt,

        String status,
        String league,

        @JsonProperty("is_streamer")
        Boolean streamer,

        Boolean verified) {
}
