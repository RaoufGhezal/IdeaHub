package com.cscc.ideahub.auth.repository;

import com.cscc.ideahub.auth.entity.Session;
import com.cscc.ideahub.users.entity.User;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

@Repository
public interface SessionRepository extends JpaRepository<Session, UUID> {

  @Transactional
  void deleteByUser(User user);
}
