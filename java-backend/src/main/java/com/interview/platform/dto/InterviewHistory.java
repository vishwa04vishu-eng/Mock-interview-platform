package com.interview.platform.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InterviewHistory {

    private String answerId;

    private String questionId;

    private String questionText;

    private String category;

    private String difficulty;

    private String answerText;

    private Double score;

    private String feedback;

    private LocalDateTime submittedAt;
}
