package com.interview.platform.service;

import com.interview.platform.dto.UserLoginRequest;
import com.interview.platform.dto.UserRegisterRequest;
import com.interview.platform.dto.AuthResponse;
import com.interview.platform.exception.BusinessException;
import com.interview.platform.service.FirestoreService;
import com.interview.platform.security.JwtTokenProvider;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class AuthService {

    @Autowired
    private FirestoreService firestoreService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtTokenProvider jwtTokenProvider;

    public AuthResponse register(UserRegisterRequest request) {
        log.info("Registering new user: {}", request.getEmail());

        try {
            java.util.Map<String, Object> userMap = firestoreService.createUser(request.getEmail(), request.getName(), passwordEncoder.encode(request.getPassword()));

            return AuthResponse.builder()
                    .token(jwtTokenProvider.generateTokenFromUsername((String) userMap.get("email")))
                    .type("Bearer")
                    .userId(String.valueOf(userMap.get("id")))
                    .name((String) userMap.get("name"))
                    .email((String) userMap.get("email"))
                    .build();
        } catch (Exception e) {
            throw new BusinessException("Registration failed: " + e.getMessage());
        }
    }

    public AuthResponse login(UserLoginRequest request) {
        log.info("Logging in user: {}", request.getEmail());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        String token = jwtTokenProvider.generateToken(authentication);
        try {
            java.util.Map<String, Object> userMap = firestoreService.getUserByEmail(request.getEmail());

            return AuthResponse.builder()
                    .token(token)
                    .type("Bearer")
                    .userId(String.valueOf(userMap.get("id")))
                    .name((String) userMap.get("name"))
                    .email((String) userMap.get("email"))
                    .build();
        } catch (Exception e) {
            throw new BusinessException("User not found");
        }
    }
}
