package com.campus.skillportal.controller;

import com.campus.skillportal.model.Skill;
import com.campus.skillportal.model.User;
import com.campus.skillportal.service.AuthService;
import com.campus.skillportal.service.SkillService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/skills")
@RequiredArgsConstructor
public class SkillController {

    private final SkillService skillService;
    private final AuthService authService;

    // ─── GET All Skills ───────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<List<Skill>> getAllSkills(
            @RequestParam(required = false) Skill.SkillType type,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String keyword) {

        List<Skill> skills;
        if (keyword != null && !keyword.isBlank()) {
            skills = skillService.searchSkills(type, keyword);
        } else if (category != null) {
            skills = skillService.getSkillsByCategory(category);
        } else if (type != null) {
            skills = skillService.getSkillsByType(type);
        } else {
            skills = skillService.getAllSkills();
        }
        return ResponseEntity.ok(skills);
    }

    // ─── GET All Categories ───────────────────────────────────────────────────

    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        return ResponseEntity.ok(skillService.getAllCategories());
    }

    // ─── GET Skill by ID ──────────────────────────────────────────────────────

    @GetMapping("/{skillId}")
    public ResponseEntity<?> getSkillById(@PathVariable Long skillId) {
        try {
            return ResponseEntity.ok(skillService.getSkillById(skillId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ─── GET Skills for a User ────────────────────────────────────────────────

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Skill>> getSkillsByUser(
            @PathVariable Long userId,
            @RequestParam(required = false) Skill.SkillType type) {
        if (type != null) {
            return ResponseEntity.ok(skillService.getSkillsByUserAndType(userId, type));
        }
        return ResponseEntity.ok(skillService.getSkillsByUser(userId));
    }

    // ─── GET My Skills ────────────────────────────────────────────────────────

    @GetMapping("/my")
    public ResponseEntity<List<Skill>> getMySkills(
            @RequestParam(required = false) Skill.SkillType type) {
        User currentUser = authService.getCurrentUser();
        if (type != null) {
            return ResponseEntity.ok(skillService.getSkillsByUserAndType(currentUser.getId(), type));
        }
        return ResponseEntity.ok(skillService.getSkillsByUser(currentUser.getId()));
    }

    // ─── POST Add Skill ───────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<?> addSkill(@Valid @RequestBody SkillRequest req) {
        try {
            User currentUser = authService.getCurrentUser();
            Skill skill = skillService.addSkill(
                    currentUser.getId(), req.getName(), req.getCategory(),
                    req.getDescription(), req.getSkillType(), req.getProficiencyLevel()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(skill);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ─── PUT Update Skill ─────────────────────────────────────────────────────

    @PutMapping("/{skillId}")
    public ResponseEntity<?> updateSkill(@PathVariable Long skillId,
                                          @Valid @RequestBody SkillUpdateRequest req) {
        try {
            User currentUser = authService.getCurrentUser();
            Skill updated = skillService.updateSkill(
                    skillId, currentUser.getId(), req.getName(), req.getCategory(),
                    req.getDescription(), req.getSkillType(), req.getProficiencyLevel()
            );
            return ResponseEntity.ok(updated);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ─── DELETE Skill ─────────────────────────────────────────────────────────

    @DeleteMapping("/{skillId}")
    public ResponseEntity<?> deleteSkill(@PathVariable Long skillId) {
        try {
            User currentUser = authService.getCurrentUser();
            skillService.deleteSkill(skillId, currentUser.getId());
            return ResponseEntity.ok(Map.of("message", "Skill deleted successfully"));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ─── Request DTOs ─────────────────────────────────────────────────────────

    @Data
    public static class SkillRequest {
        @NotBlank(message = "Skill name is required")
        @Size(max = 100)
        private String name;

        @Size(max = 100)
        private String category;

        @Size(max = 500)
        private String description;

        @NotNull(message = "Skill type (OFFERED or WANTED) is required")
        private Skill.SkillType skillType;

        private Skill.ProficiencyLevel proficiencyLevel;
    }

    @Data
    public static class SkillUpdateRequest {
        @Size(max = 100)
        private String name;

        @Size(max = 100)
        private String category;

        @Size(max = 500)
        private String description;

        private Skill.SkillType skillType;
        private Skill.ProficiencyLevel proficiencyLevel;
    }
}