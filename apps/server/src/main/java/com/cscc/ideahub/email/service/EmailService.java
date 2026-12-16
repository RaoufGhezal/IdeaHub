package com.cscc.ideahub.email.service;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class EmailService {

  @Value("${resend.api-key:}")
  private String apiKey;

  @Value("${resend.from}")
  private String from;

  public void sendVerificationEmail(String email, String code) {
    sendEmail(
        email,
        code,
        "Verify your IdeaHub email",
        "<h2>Welcome to IdeaHub</h2><p>Your verification code is:</p>");
  }

  public void sendAccountActionVerificationEmail(String email, String code) {
    sendEmail(
        email,
        code,
        "Confirm your IdeaHub account change",
        "<h2>Confirm your account change</h2><p>Your verification code is:</p>");
  }

  public void sendPasswordResetEmail(String email, String code) {
    sendEmail(
        email,
        code,
        "Reset your IdeaHub password",
        "<h2>Password reset</h2><p>Your password reset code is:</p>");
  }

  private void sendEmail(String email, String code, String subject, String message) {
    if (apiKey.isBlank()) {
      throw new IllegalStateException("RESEND_API_KEY is required to send verification emails");
    }

    Map<String, Object> emailMessage =
        Map.of(
            "from",
            from,
            "to",
            List.of(email),
            "subject",
            subject,
            "html",
            message + "<h1>" + code + "</h1><p>This code is valid for 10 minutes.</p>");

    RestClient.create()
        .post()
        .uri("https://api.resend.com/emails")
        .contentType(MediaType.APPLICATION_JSON)
        .header("Authorization", "Bearer " + apiKey)
        .body(emailMessage)
        .retrieve()
        .toBodilessEntity();
  }
}
