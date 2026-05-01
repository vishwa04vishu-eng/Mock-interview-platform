package com.interview.platform.dto;

import lombok.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubmitAnswerRequest {

    @NotNull(message = "Question ID cannot be null")
    private String questionId;

    @NotBlank(message = "Answer text cannot be blank")
    private String answerText;
}
