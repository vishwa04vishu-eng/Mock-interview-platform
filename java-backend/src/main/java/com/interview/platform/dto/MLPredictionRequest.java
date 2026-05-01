package com.interview.platform.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MLPredictionRequest {

    private double[] features;
}
