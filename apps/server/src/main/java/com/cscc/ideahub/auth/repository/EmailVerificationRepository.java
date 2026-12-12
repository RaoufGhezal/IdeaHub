package com.cscc.ideahub.auth.repository;

import com.cscc.ideahub.auth.entity.EmailVerification;
import com.cscc.ideahub.users.entity.User;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface EmailVerificationRepository extends JpaRepository<EmailVerification, UUID> {

  Optional<EmailVerification> findFirstByUserOrderByExpiresAtDesc(User user);

  @Transactional
  void deleteByUser(User user);
}
