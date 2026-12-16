package com.cscc.ideahub.notification.service;

import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.cscc.ideahub.notification.dto.NotificationMessage;
import com.cscc.ideahub.notification.dto.NotificationResponse;
import com.cscc.ideahub.notification.entity.Notification;
import com.cscc.ideahub.notification.repository.NotificationRepository;
import com.cscc.ideahub.users.entity.User;
import com.cscc.ideahub.users.repository.UserRepository;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

  @Mock private SimpMessagingTemplate messagingTemplate;
  @Mock private NotificationRepository notificationRepository;
  @Mock private UserRepository userRepository;

  private final UUID userId = UUID.randomUUID();
  private final UUID notificationId = UUID.randomUUID();
  private NotificationService notificationService;

  @BeforeEach
  void setUp() {
    notificationService =
        new NotificationService(messagingTemplate, notificationRepository, userRepository);
    User user = new User();
    user.setId(userId);
    when(userRepository.findById(userId)).thenReturn(Optional.of(user));
  }

  @AfterEach
  void clearTransactionSynchronization() {
    if (TransactionSynchronizationManager.isSynchronizationActive()) {
      TransactionSynchronizationManager.clearSynchronization();
    }
  }

  @Test
  void publishesSavedNotificationToUserAfterCommit() {
    Instant createdAt = Instant.parse("2026-12-15T20:00:00Z");
    when(notificationRepository.save(org.mockito.ArgumentMatchers.any()))
        .thenAnswer(
            invocation -> {
              Notification notification = invocation.getArgument(0);
              notification.setId(notificationId);
              notification.setCreatedAt(createdAt);
              return notification;
            });
    TransactionSynchronizationManager.initSynchronization();

    notificationService.sendNotification(
        userId, new NotificationMessage("A new vote", "NEW_VOTE", "/ideas/" + notificationId));

    verifyNoInteractions(messagingTemplate);
    TransactionSynchronizationManager.getSynchronizations()
        .forEach(synchronization -> synchronization.afterCommit());

    NotificationResponse expected =
        new NotificationResponse(
            notificationId, "A new vote", "NEW_VOTE", false, createdAt, "/ideas/" + notificationId);
    verify(messagingTemplate)
        .convertAndSendToUser(eq(userId.toString()), eq("/queue/notifications"), eq(expected));
  }
}
