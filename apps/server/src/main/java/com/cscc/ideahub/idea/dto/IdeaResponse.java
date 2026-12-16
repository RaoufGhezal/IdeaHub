package com.cscc.ideahub.idea.dto;

import com.cscc.ideahub.common.enums.IdeaCategory;
import com.cscc.ideahub.common.enums.IdeaStatus;
import java.io.Serializable;
import java.time.Instant;
import java.util.UUID;

public record IdeaResponse(
    UUID id,
    String title,
    String description,
    IdeaCategory category,
    IdeaStatus status,
    Boolean isFeatured,
    String rejectionReason,
    Instant createdAt,
    Instant publishedAt,
    Instant updatedAt,
    String authorUsername,
    String authorAvatar,
    long voteCount,
    long commentCount)
    implements Serializable {}
