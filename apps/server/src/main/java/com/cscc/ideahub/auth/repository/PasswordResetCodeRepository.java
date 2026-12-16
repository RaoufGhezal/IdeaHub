package com.cscc.ideahub.auth.repository;

import com.cscc.ideahub.auth.entity.PasswordResetCode;
import com.cscc.ideahub.users.entity.User;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface PasswordResetCodeRepository extends JpaRepository<PasswordResetCode, UUID> {

  Optional<PasswordResetCode> findFirstByUserOrderByExpiresAtDesc(User user);

  @Transactional
  void deleteByUser(User user);
}
