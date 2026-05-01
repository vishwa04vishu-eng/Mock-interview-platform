package com.interview.platform.controller;

import com.interview.platform.dto.QuestionResponse;
import com.interview.platform.dto.ApiResponse;
import com.interview.platform.service.FirestoreService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/questions")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class QuestionController {

    @Autowired
    private FirestoreService firestoreService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<QuestionResponse>>> getAllQuestions() {
        try {
            List<Map<String, Object>> questions = firestoreService.getAllQuestions();
            List<QuestionResponse> responses = questions.stream()
                    .map(q -> QuestionResponse.builder()
                        .id(String.valueOf(q.getOrDefault("id", "0")))
                        .questionText((String) q.get("questionText"))
                        .category((String) q.get("domain"))
                        .difficulty((String) q.get("difficulty"))
                        .build())
                    .collect(Collectors.toList());
            return ResponseEntity.ok(ApiResponse.<List<QuestionResponse>>builder()
                    .success(true).message("Success").data(responses)
                    .code(HttpStatus.OK.value()).build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    ApiResponse.<List<QuestionResponse>>builder()
                    .success(false).message("Error").code(HttpStatus.INTERNAL_SERVER_ERROR.value()).build());
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<QuestionResponse>> getQuestionById(@PathVariable String id) {
        try {
            Map<String, Object> q = firestoreService.getQuestion(String.valueOf(id));
            QuestionResponse response = QuestionResponse.builder()
                    .id(id)
                    .questionText((String) q.get("questionText"))
                    .category((String) q.get("domain"))
                    .difficulty((String) q.get("difficulty"))
                    .build();
            return ResponseEntity.ok(ApiResponse.<QuestionResponse>builder()
                    .success(true).message("Success").data(response)
                    .code(HttpStatus.OK.value()).build());
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
                    ApiResponse.<QuestionResponse>builder()
                    .success(false).message("Not found").code(HttpStatus.NOT_FOUND.value()).build());
        }
    }
}
