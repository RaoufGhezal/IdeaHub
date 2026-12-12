package com.cscc.ideahub.notification.repository;

import com.cscc.ideahub.notification.entity.Notification;
import com.cscc.ideahub.users.entity.User;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, UUID> {

  List<Notification> findByUserOrderByCreatedAtDesc(User user);

  List<Notification> findByUserAndReadFalse(User user);

  long countByUserAndReadFalse(User user);

  Optional<Notification> findByIdAndUser(UUID id, User user);
}
