package com.interview.platform.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnswerResponse {

    private String id;

    private String questionText;

    private String answerText;

    private Double score;

    private String feedback;

    private LocalDateTime submittedAt;

    private String status;

    private String message;
}
