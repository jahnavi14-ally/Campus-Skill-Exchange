package com.campus.skillportal.service;

import com.campus.skillportal.model.User;
import com.campus.skillportal.repository.UserRepository;
import com.campus.skillportal.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    // ─── Register ─────────────────────────────────────────────────────────────

    @Transactional
    public Map<String, Object> register(String name, String email, String password,
                                        String department, Integer year, String bio) {
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Email is already registered: " + email);
        }

        User user = User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode(password))
                .department(department)
                .year(year)
                .bio(bio)
                .build();

        user = userRepository.save(user);

        String token = jwtUtil.generateTokenFromEmail(user.getEmail());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("tokenType", "Bearer");
        response.put("expiresIn", jwtUtil.getExpirationMs());
        response.put("user", sanitizeUser(user));
        return response;
    }

    // ─── Login ────────────────────────────────────────────────────────────────

    public Map<String, Object> login(String email, String password) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(email, password)
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);

        String token = jwtUtil.generateToken(authentication);

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found after auth"));

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("tokenType", "Bearer");
        response.put("expiresIn", jwtUtil.getExpirationMs());
        response.put("user", sanitizeUser(user));
        return response;
    }

    // ─── Get Current User ─────────────────────────────────────────────────────

    public User getCurrentUser() {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext()
                .getAuthentication().getPrincipal();
        return userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new IllegalStateException("Authenticated user not found in DB"));
    }

    // ─── Update Profile ───────────────────────────────────────────────────────

    @Transactional
    public User updateProfile(Long userId, String name, String department, Integer year,
                              String bio, String profilePicUrl) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        if (name != null) user.setName(name);
        if (department != null) user.setDepartment(department);
        if (year != null) user.setYear(year);
        if (bio != null) user.setBio(bio);
        if (profilePicUrl != null) user.setProfilePicUrl(profilePicUrl);

        return userRepository.save(user);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private Map<String, Object> sanitizeUser(User user) {
        Map<String, Object> u = new HashMap<>();
        u.put("id", user.getId());
        u.put("name", user.getName());
        u.put("email", user.getEmail());
        u.put("department", user.getDepartment());
        u.put("year", user.getYear());
        u.put("bio", user.getBio());
        u.put("profilePicUrl", user.getProfilePicUrl());
        u.put("createdAt", user.getCreatedAt());
        return u;
    }
}