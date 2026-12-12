package com.cscc.ideahub.common.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ErrorCode {
  IDEA_NOT_FOUND("1404", "Idea not found"),
  USER_NOT_FOUND("1404", "User not found"),
  ACCESS_DENIED("1403", "Access denied");

  private final String code;
  private final String msg;
}
