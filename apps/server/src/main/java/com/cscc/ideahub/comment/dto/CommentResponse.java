package com.cscc.ideahub.comment.dto;

import java.time.Instant;
import java.util.UUID;

public record CommentResponse(
    UUID id,
    String content,
    UUID authorId,
    String authorUsername,
    Instant createdAt,
    Instant updatedAt) {}
