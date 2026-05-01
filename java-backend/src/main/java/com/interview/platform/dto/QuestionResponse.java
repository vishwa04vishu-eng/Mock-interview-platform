package com.interview.platform.dto;

import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuestionResponse {

    private String id;

    private String questionText;

    private String category;

    private String difficulty;

    private String description;

    private LocalDateTime createdAt;
}
