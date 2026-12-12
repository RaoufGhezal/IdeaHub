package com.cscc.ideahub.users.repository;

import com.cscc.ideahub.common.enums.Role;
import com.cscc.ideahub.users.entity.User;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {
  Optional<User> findByEmail(String email);

  Optional<User> findByUsername(String username);

  Optional<User> findByGoogleId(String googleId);

  List<User> findByRole(Role role);
}
