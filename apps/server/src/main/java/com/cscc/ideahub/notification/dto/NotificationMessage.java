package com.cscc.ideahub.notification.dto;

public class NotificationMessage {

  private final String message;
  private final String type;
  private final String link;

  public NotificationMessage(String message, String type, String link) {
    this.message = message;
    this.type = type;
    this.link = link;
  }

  public String getMessage() {
    return message;
  }

  public String getType() {
    return type;
  }

  public String getLink() {
    return link;
  }
}
