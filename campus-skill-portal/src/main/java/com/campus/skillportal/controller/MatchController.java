package com.campus.skillportal.controller;

import com.campus.skillportal.model.User;
import com.campus.skillportal.service.AuthService;
import com.campus.skillportal.service.MatchService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/matches")
@RequiredArgsConstructor
public class MatchController {

    private final MatchService matchService;
    private final AuthService authService;

    // ─── GET My Mutual Matches ────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<?> getMyMatches() {
        try {
            User currentUser = authService.getCurrentUser();
            List<MatchService.MatchResult> matches = matchService.findMutualMatches(currentUser.getId());
            return ResponseEntity.ok(matches);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ─── GET Matches for a Specific User (admin / public profile use) ─────────

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getMatchesForUser(@PathVariable Long userId) {
        try {
            List<MatchService.MatchResult> matches = matchService.findMutualMatches(userId);
            return ResponseEntity.ok(matches);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ─── GET Users Offering a Specific Skill ─────────────────────────────────

    @GetMapping("/offering")
    public ResponseEntity<List<User>> getUsersOfferingSkill(@RequestParam String skill) {
        List<User> users = matchService.findUsersOfferingSkill(skill);
        return ResponseEntity.ok(users);
    }

    // ─── GET Suggested Skills for Current User ────────────────────────────────

    @GetMapping("/suggestions")
    public ResponseEntity<?> getSuggestedSkills() {
        try {
            User currentUser = authService.getCurrentUser();
            List<String> suggestions = matchService.getSuggestedSkillsForUser(currentUser.getId());
            return ResponseEntity.ok(Map.of("suggestions", suggestions));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}