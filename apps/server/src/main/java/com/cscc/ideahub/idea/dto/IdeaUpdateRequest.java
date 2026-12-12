package com.cscc.ideahub.idea.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IdeaUpdateRequest {

  @NotBlank
  @Size(max = 200)
  private String title;

  @NotBlank
  @Size(max = 10000)
  private String description;

  @NotBlank
  @Size(max = 100)
  private String category;
}
