package com.interview.platform.dto;

import lombok.*;
import com.fasterxml.jackson.annotation.JsonProperty;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MLPredictionResponse {

    private Double prediction;

    @JsonProperty("stdDev")
    private Double standardDeviation;

    private Double min;

    private Double max;

    private String error;
}
