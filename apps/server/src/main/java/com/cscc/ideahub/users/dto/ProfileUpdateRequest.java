package com.cscc.ideahub.users.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ProfileUpdateRequest {

  @Size(min = 1, max = 50)
  @NotBlank
  private String username;

  @Size(max = 100)
  private String firstName;

  @Size(max = 100)
  private String lastName;

  @Size(max = 2048)
  private String avatar;

  @Size(max = 500)
  private String bio;
}
