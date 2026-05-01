package com.interview.platform.controller;

import com.interview.platform.dto.AnswerResponse;
import com.interview.platform.dto.ApiResponse;
import com.interview.platform.dto.SubmitAnswerRequest;
import com.interview.platform.dto.InterviewHistory;
import com.interview.platform.service.FirestoreService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/answers")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class AnswerController {

    @Autowired
    private FirestoreService firestoreService;

    @PostMapping("/submit")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<AnswerResponse>> submitAnswer(
            @Valid @RequestBody SubmitAnswerRequest request) {
        try {
            String username = getAuthenticatedUsername();
            Map<String, Object> answer = firestoreService.submitAnswer(
                    username, String.valueOf(request.getQuestionId()),
                    request.getAnswerText());
            AnswerResponse response = AnswerResponse.builder()
                    .id(String.valueOf(answer.getOrDefault("id", "0")))
                    .score(((Number) answer.getOrDefault("score", 0.0)).doubleValue())
                    .feedback((String) answer.get("feedback"))
                    .build();
            return ResponseEntity.status(HttpStatus.CREATED).body(
                    ApiResponse.<AnswerResponse>builder()
                    .success(true).message("Submitted").data(response)
                    .code(HttpStatus.CREATED.value()).build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    ApiResponse.<AnswerResponse>builder()
                    .success(false).message("Error").code(HttpStatus.INTERNAL_SERVER_ERROR.value()).build());
        }
    }

    @GetMapping("/history")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<List<InterviewHistory>>> getInterviewHistory() {
        try {
            String username = getAuthenticatedUsername();
            List<Map<String, Object>> answers = firestoreService.getUserAnswers(username);
            List<InterviewHistory> history = answers.stream()
                    .map(a -> InterviewHistory.builder()
                        .answerId(String.valueOf(a.getOrDefault("id", "0")))
                        .questionId(String.valueOf(a.getOrDefault("questionId", "0")))
                        .score(((Number) a.getOrDefault("score", 0.0)).doubleValue())
                        .feedback((String) a.get("feedback"))
                        .submittedAt(java.time.LocalDateTime.ofInstant(java.time.Instant.ofEpochMilli(((Number) a.getOrDefault("timestamp", System.currentTimeMillis())).longValue()), java.time.ZoneId.systemDefault()))
                        .build())
                    .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.<List<InterviewHistory>>builder()
                    .success(true).message("Success").data(history)
                    .code(HttpStatus.OK.value()).build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    ApiResponse.<List<InterviewHistory>>builder()
                    .success(false).message("Error").code(HttpStatus.INTERNAL_SERVER_ERROR.value()).build());
        }
    }

    @GetMapping("/{answerId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<ApiResponse<InterviewHistory>> getAnswerById(@PathVariable String answerId) {
        try {
            Map<String, Object> a = firestoreService.getAnswer(answerId);
            InterviewHistory history = InterviewHistory.builder()
                    .answerId(answerId)
                    .questionId(String.valueOf(a.getOrDefault("questionId", "0")))
                    .score(((Number) a.getOrDefault("score", 0.0)).doubleValue())
                    .feedback((String) a.get("feedback"))
                    .submittedAt(java.time.LocalDateTime.ofInstant(java.time.Instant.ofEpochMilli(((Number) a.getOrDefault("timestamp", System.currentTimeMillis())).longValue()), java.time.ZoneId.systemDefault()))
                    .build();
            return ResponseEntity.ok(ApiResponse.<InterviewHistory>builder()
                    .success(true).message("Success").data(history)
                    .code(HttpStatus.OK.value()).build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    ApiResponse.<InterviewHistory>builder()
                    .success(false).message("Not found").code(HttpStatus.NOT_FOUND.value()).build());
        }
    }

    private String getAuthenticatedUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null ? auth.getName() : "anonymous";
    }
}
