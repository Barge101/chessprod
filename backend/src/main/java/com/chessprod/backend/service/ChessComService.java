package com.chessprod.backend.service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.KeyStore;
import java.time.Duration;
import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

import javax.net.ssl.SSLContext;
import javax.net.ssl.TrustManagerFactory;

import org.springframework.stereotype.Service;

import com.chessprod.backend.dto.ChessComCategoryStats;
import com.chessprod.backend.dto.ChessComProfile;
import com.chessprod.backend.dto.ChessComStatsResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class ChessComService {

    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[A-Za-z0-9_-]{2,50}$");
    private static final String PLAYER_URL = "https://api.chess.com/pub/player/";

    private final HttpClient httpClient;
    private final ObjectMapper objectMapper;

    public ChessComService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.httpClient = buildHttpClient();
    }

    public ChessComProfile fetchProfile(String username) {
        String normalizedUsername = normalizeUsername(username);

        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create(PLAYER_URL + normalizedUsername))
                    .timeout(Duration.ofSeconds(10))
                    .header("Accept", "application/json")
                    .header("User-Agent", "chessprod-student-progress/1.0")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 404) {
                throw new IllegalArgumentException("Chess.com user not found.");
            }

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalArgumentException("Unable to verify Chess.com user right now. Please try again.");
            }

            JsonNode json = objectMapper.readTree(response.body());
            String profileUsername = textValue(json, "username");

            if (profileUsername == null || profileUsername.isBlank()) {
                throw new IllegalArgumentException("Chess.com user not found.");
            }

            return new ChessComProfile(
                    longValue(json, "player_id"),
                    profileUsername,
                    textValue(json, "url"),
                    textValue(json, "avatar"),
                    textValue(json, "title"),
                    textValue(json, "name"),
                    textValue(json, "location"),
                    textValue(json, "country"),
                    intValue(json, "followers"),
                    longValue(json, "joined"),
                    longValue(json, "last_online"),
                    textValue(json, "status"),
                    textValue(json, "league"),
                    booleanValue(json, "is_streamer"),
                    booleanValue(json, "verified"));
        } catch (IllegalArgumentException error) {
            throw error;
        } catch (Exception error) {
            throw new IllegalArgumentException("Unable to verify Chess.com user right now. Please try again.");
        }
    }

    public ChessComStatsResponse fetchStats(String username) {
        String normalizedUsername = normalizeUsername(username);

        try {
            HttpRequest request = HttpRequest.newBuilder(URI.create(PLAYER_URL + normalizedUsername + "/stats"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Accept", "application/json")
                    .header("User-Agent", "chessprod-student-progress/1.0")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 404) {
                throw new IllegalArgumentException("Chess.com user not found.");
            }

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                throw new IllegalArgumentException("Unable to load Chess.com progress right now. Please try again.");
            }

            JsonNode json = objectMapper.readTree(response.body());
            return ChessComStatsResponse.builder()
                    .username(normalizedUsername)
                    .categories(List.of(
                            buildCategory(json, "chess_rapid", "Rapid"),
                            buildCategory(json, "chess_blitz", "Blitz"),
                            buildCategory(json, "chess_bullet", "Bullet"),
                            buildCategory(json, "chess_daily", "Daily")))
                    .build();
        } catch (IllegalArgumentException error) {
            throw error;
        } catch (Exception error) {
            throw new IllegalArgumentException("Unable to load Chess.com progress right now. Please try again.");
        }
    }

    public String normalizeUsername(String username) {
        if (username == null || username.isBlank()) {
            throw new IllegalArgumentException("Chess.com username is required.");
        }

        String trimmed = username.trim();
        if (!USERNAME_PATTERN.matcher(trimmed).matches()) {
            throw new IllegalArgumentException("Enter a valid Chess.com username.");
        }

        return trimmed.toLowerCase(Locale.ROOT);
    }

    private String textValue(JsonNode json, String fieldName) {
        JsonNode value = json.path(fieldName);
        return value.isMissingNode() || value.isNull() ? null : value.asText();
    }

    private Integer intValue(JsonNode json, String fieldName) {
        JsonNode value = json.path(fieldName);
        return value.isMissingNode() || value.isNull() ? null : value.asInt();
    }

    private Long longValue(JsonNode json, String fieldName) {
        JsonNode value = json.path(fieldName);
        return value.isMissingNode() || value.isNull() ? null : value.asLong();
    }

    private Boolean booleanValue(JsonNode json, String fieldName) {
        JsonNode value = json.path(fieldName);
        return value.isMissingNode() || value.isNull() ? null : value.asBoolean();
    }

    private ChessComCategoryStats buildCategory(JsonNode json, String key, String label) {
        JsonNode category = json.path(key);
        Integer wins = intValue(category.path("record"), "win");
        Integer losses = intValue(category.path("record"), "loss");
        Integer draws = intValue(category.path("record"), "draw");

        return ChessComCategoryStats.builder()
                .key(key)
                .label(label)
                .rating(intValue(category.path("last"), "rating"))
                .games(sum(wins, losses, draws))
                .wins(wins)
                .losses(losses)
                .draws(draws)
                .bestRating(intValue(category.path("best"), "rating"))
                .build();
    }

    private Integer sum(Integer... values) {
        int total = 0;
        boolean hasValue = false;
        for (Integer value : values) {
            if (value != null) {
                total += value;
                hasValue = true;
            }
        }
        return hasValue ? total : null;
    }

    private HttpClient buildHttpClient() {
        HttpClient.Builder builder = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8));

        SSLContext windowsTrustContext = buildWindowsTrustContext();
        if (windowsTrustContext != null) {
            builder.sslContext(windowsTrustContext);
        }

        return builder.build();
    }

    private SSLContext buildWindowsTrustContext() {
        try {
            KeyStore windowsRoot = KeyStore.getInstance("Windows-ROOT");
            windowsRoot.load(null, null);

            TrustManagerFactory trustManagerFactory = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
            trustManagerFactory.init(windowsRoot);

            SSLContext sslContext = SSLContext.getInstance("TLS");
            sslContext.init(null, trustManagerFactory.getTrustManagers(), null);
            return sslContext;
        } catch (Exception exception) {
            return null;
        }
    }
}
