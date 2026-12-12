package com.cscc.ideahub.auth.dto;

import com.cscc.ideahub.users.dto.UserResponse;

public record AuthResponse(String message, UserResponse user, String email) {}
