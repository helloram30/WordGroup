package com.wordgroup.game.controller;

import com.wordgroup.game.model.auth.AuthResponse;
import com.wordgroup.game.model.auth.LoginRequest;
import com.wordgroup.game.model.auth.RegisterRequest;
import com.wordgroup.game.service.auth.AuthenticationService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationService authenticationService;

    public AuthController(AuthenticationService authenticationService) {
        this.authenticationService = authenticationService;
    }

    @PostMapping("/register")
    public AuthResponse register(@RequestBody RegisterRequest request) {
        return authenticationService.register(request.username(), request.password());
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest request) {
        return authenticationService.login(request.username(), request.password());
    }

    @PostMapping("/guest")
    public AuthResponse guest() {
        return authenticationService.loginAsGuest();
    }
}
