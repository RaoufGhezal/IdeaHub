package com.cscc.ideahub.notification.service;

import com.cscc.ideahub.notification.dto.NotificationMessage;
import com.cscc.ideahub.notification.dto.NotificationResponse;
import com.cscc.ideahub.notification.entity.Notification;
import com.cscc.ideahub.notification.repository.NotificationRepository;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NotificationService {

  private final SimpMessagingTemplate messagingTemplate;
  private final NotificationRepository notificationRepository;
  private final UserRepository userRepository;

  public NotificationService(
      SimpMessagingTemplate messagingTemplate,
      NotificationRepository notificationRepository,
      UserRepository userRepository) {
    this.messagingTemplate = messagingTemplate;
    this.notificationRepository = notificationRepository;
    this.userRepository = userRepository;
  }

  public List<NotificationResponse> getNotifications(UUID userId) {
    User user = findUser(userId);
    return notificationRepository.findByUserOrderByCreatedAtDesc(user).stream()
        .map(this::toResponse)
        .toList();
  }

  public long getUnreadCount(UUID userId) {
    return notificationRepository.countByUserAndReadFalse(findUser(userId));
  }

  @Transactional
  public NotificationResponse markAsRead(UUID userId, UUID notificationId) {
    Notification notification = findNotification(userId, notificationId);
    notification.setRead(true);
    return toResponse(notificationRepository.save(notification));
  }

  @Transactional
  public long markAllAsRead(UUID userId) {
    User user = findUser(userId);
    List<Notification> notifications = notificationRepository.findByUserAndReadFalse(user);
    notifications.forEach(notification -> notification.setRead(true));
    notificationRepository.saveAll(notifications);
    return notifications.size();
  }

  @Transactional
  public void deleteNotification(UUID userId, UUID notificationId) {
    notificationRepository.delete(findNotification(userId, notificationId));
  }

  @Transactional
  public void sendNotification(UUID userId, NotificationMessage message) {
    User user = findUser(userId);
    Notification notification = new Notification();
    notification.setUser(user);
    notification.setMessage(message.getMessage());
    notification.setType(message.getType());
    notification.setLink(message.getLink());
    notification = notificationRepository.save(notification);
    NotificationResponse response = toResponse(notification);
    String recipient = user.getId().toString();
    TransactionSynchronizationManager.registerSynchronization(
        new TransactionSynchronization() {
          @Override
          public void afterCommit() {
            messagingTemplate.convertAndSendToUser(recipient, "/queue/notifications", response);
          }
        });
  }

  private Notification findNotification(UUID userId, UUID notificationId) {
    User user = findUser(userId);
    return notificationRepository
        .findByIdAndUser(notificationId, user)
        .orElseThrow(
            () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
  }

  private User findUser(UUID userId) {
    return userRepository
        .findById(userId)
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
  }

  private NotificationResponse toResponse(Notification notification) {
    return new NotificationResponse(
        notification.getId(),
        notification.getMessage(),
        notification.getType(),
        notification.isRead(),
        notification.getCreatedAt(),
        notification.getLink());
  }
}
