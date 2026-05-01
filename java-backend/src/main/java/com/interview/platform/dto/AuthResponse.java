package com.interview.platform.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {

    private String token;

    private String type;

    private String userId;

    private String name;

    private String email;

    private String message;
}
