package com.cscc.ideahub.users.dto;

public record UserResponse(
    String id,
    String username,
    String firstName,
    String lastName,
    String email,
    String avatar,
    String bio,
    String role) {}
