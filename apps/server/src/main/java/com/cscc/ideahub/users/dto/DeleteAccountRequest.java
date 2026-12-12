package com.cscc.ideahub.users.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DeleteAccountRequest {

  @NotBlank
  @Size(min = 6, max = 6)
  private String verificationCode;
}
