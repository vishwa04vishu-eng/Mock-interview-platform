package com.interview.platform.service;

import com.interview.platform.dto.MLPredictionRequest;
import com.interview.platform.dto.MLPredictionResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Slf4j
@Service
public class MLIntegrationService {

    @Autowired
    private RestTemplate restTemplate;

    @Value("${ml.api.url:http://localhost:5000}")
    private String mlApiUrl;

    public Double getPredictionScore(double[] features) {
        log.info("Calling ML API with features array of length: {}", features.length);

        try {
            MLPredictionRequest request = MLPredictionRequest.builder()
                    .features(features)
                    .build();

            MLPredictionResponse response = restTemplate.postForObject(
                    mlApiUrl + "/predict",
                    request,
                    MLPredictionResponse.class
            );

            if (response != null && response.getError() == null) {
                log.info("ML API returned prediction: {}", response.getPrediction());
                return response.getPrediction();
            } else {
                log.error("ML API returned error: {}", response != null ? response.getError() : "Unknown error");
                return 5.0; // Default middle score if API fails
            }
        } catch (Exception ex) {
            log.error("Error calling ML API: {}", ex.getMessage());
            return 5.0; // Fallback score
        }
    }

    public MLPredictionResponse getDetailedPrediction(double[] features) {
        log.info("Calling ML API for detailed prediction with features array of length: {}", features.length);

        try {
            MLPredictionRequest request = MLPredictionRequest.builder()
                    .features(features)
                    .build();

            MLPredictionResponse response = restTemplate.postForObject(
                    mlApiUrl + "/predict",
                    request,
                    MLPredictionResponse.class
            );

            if (response != null) {
                log.info("ML API returned detailed prediction: {}", response);
                return response;
            } else {
                log.error("ML API returned null response");
                return MLPredictionResponse.builder()
                        .prediction(5.0)
                        .standardDeviation(0.5)
                        .min(4.5)
                        .max(5.5)
                        .build();
            }
        } catch (Exception ex) {
            log.error("Error calling ML API: {}", ex.getMessage());
            return MLPredictionResponse.builder()
                    .prediction(5.0)
                    .standardDeviation(0.5)
                    .min(4.5)
                    .max(5.5)
                    .build();
        }
    }
}
