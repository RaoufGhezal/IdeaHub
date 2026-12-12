package com.cscc.ideahub.notification.dto;

public class NotificationMessage {

  private final String message;
  private final String type;

  public NotificationMessage(String message, String type) {
    this.message = message;
    this.type = type;
  }

  public String getMessage() {
    return message;
  }

  public String getType() {
    return type;
  }
}
