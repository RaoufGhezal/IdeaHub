package com.cscc.ideahub.comment.dto;

import java.io.Serializable;
import java.time.Instant;
import java.util.UUID;

public record CommentResponse(
    UUID id,
    String content,
    UUID authorId,
    String authorUsername,
    String authorAvatar,
    Instant createdAt,
    Instant updatedAt)
    implements Serializable {}
