package com.cscc.ideahub.idea.dto;

import com.cscc.ideahub.common.enums.IdeaCategory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class IdeaCreateRequest {

  @NotBlank
  @Size(max = 200)
  private String title;

  @NotBlank
  @Size(max = 10000)
  private String description;

  @NotNull private IdeaCategory category;
}
