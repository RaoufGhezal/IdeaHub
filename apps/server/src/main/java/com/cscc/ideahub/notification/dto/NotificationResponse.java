package com.cscc.ideahub.notification.dto;

import java.time.Instant;
import java.util.UUID;

public record NotificationResponse(
    UUID id, String message, String type, boolean read, Instant createdAt, String link) {}
