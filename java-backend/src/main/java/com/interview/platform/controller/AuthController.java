package com.interview.platform.controller;

import com.interview.platform.dto.UserLoginRequest;
import com.interview.platform.dto.UserRegisterRequest;
import com.interview.platform.dto.AuthResponse;
import com.interview.platform.dto.ApiResponse;
import com.interview.platform.service.AuthService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5173"})
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody UserRegisterRequest request) {
        log.info("Register endpoint called for: {}", request.getEmail());

        try {
            AuthResponse response = authService.register(request);

            return ResponseEntity.status(HttpStatus.CREATED).body(
                    ApiResponse.<AuthResponse>builder()
                            .success(true)
                            .message("User registered successfully")
                            .data(response)
                            .code(HttpStatus.CREATED.value())
                            .build()
            );
        } catch (Exception e) {
            log.error("Registration failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(
                    ApiResponse.<AuthResponse>builder()
                            .success(false)
                            .message("Registration failed: " + e.getMessage())
                            .code(HttpStatus.BAD_REQUEST.value())
                            .build()
            );
        }
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody UserLoginRequest request) {
        log.info("Login endpoint called for: {}", request.getEmail());

        try {
            AuthResponse response = authService.login(request);

            return ResponseEntity.ok(
                    ApiResponse.<AuthResponse>builder()
                            .success(true)
                            .message("Login successful")
                            .data(response)
                            .code(HttpStatus.OK.value())
                            .build()
            );
        } catch (Exception e) {
            log.error("Login failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    ApiResponse.<AuthResponse>builder()
                            .success(false)
                            .message("Invalid credentials")
                            .code(HttpStatus.UNAUTHORIZED.value())
                            .build()
            );
        }
    }
}
