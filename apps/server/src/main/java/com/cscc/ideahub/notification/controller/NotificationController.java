package com.cscc.ideahub.notification.controller;

import com.cscc.ideahub.notification.dto.NotificationResponse;
import com.cscc.ideahub.notification.service.NotificationService;
import jakarta.servlet.http.HttpServletRequest;
import java.util.List;
import java.util.UUID;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "${app.frontend-url}", allowCredentials = "true")
@RequestMapping("/api/notifications")
public class NotificationController {

  private final NotificationService notificationService;

  public NotificationController(NotificationService notificationService) {
    this.notificationService = notificationService;
  }

  @GetMapping
  public List<NotificationResponse> getNotifications(HttpServletRequest request) {
    return notificationService.getNotifications(getUserId(request));
  }

  @GetMapping("/unread-count")
  public long getUnreadCount(HttpServletRequest request) {
    return notificationService.getUnreadCount(getUserId(request));
  }

  @PatchMapping("/{id}/read")
  public NotificationResponse markAsRead(HttpServletRequest request, @PathVariable UUID id) {
    return notificationService.markAsRead(getUserId(request), id);
  }

  @PatchMapping("/read-all")
  public long markAllAsRead(HttpServletRequest request) {
    return notificationService.markAllAsRead(getUserId(request));
  }

  @DeleteMapping("/{id}")
  public void deleteNotification(HttpServletRequest request, @PathVariable UUID id) {
    notificationService.deleteNotification(getUserId(request), id);
  }

  private UUID getUserId(HttpServletRequest request) {
    return (UUID) request.getAttribute("userId");
  }
}
