package com.cscc.ideahub.admin.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RejectIdeaRequest {

  @NotBlank
  @Size(max = 1000)
  private String reason;
}
