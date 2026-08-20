package com.campus.skillportal.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "skills")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Skill {

    // ─── Skill Type ──────────────────────────────────────────────────────────

    public enum SkillType {
        OFFERED,
        WANTED
    }

    // ─── Proficiency Level ────────────────────────────────────────────────────

    public enum ProficiencyLevel {
        BEGINNER,
        INTERMEDIATE,
        ADVANCED,
        EXPERT
    }

    // ─── Skill Status ─────────────────────────────────────────────────────────

    public enum SkillStatus {
        ACTIVE,
        INACTIVE
    }

    // ─── Primary Key ─────────────────────────────────────────────────────────

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // ─── User ─────────────────────────────────────────────────────────────────

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    // ─── Skill Information ────────────────────────────────────────────────────

    @NotBlank
    @Size(max = 100)
    @Column(nullable = false)
    private String name;

    @Size(max = 100)
    private String category;

    @Size(max = 500)
    private String description;

    // ─── Skill Type ───────────────────────────────────────────────────────────

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "skill_type", nullable = false)
    private SkillType skillType;

    // ─── Proficiency ──────────────────────────────────────────────────────────

    @Enumerated(EnumType.STRING)
    @Column(name = "proficiency_level")
    private ProficiencyLevel proficiencyLevel;

    // ─── Status ───────────────────────────────────────────────────────────────

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private SkillStatus status = SkillStatus.ACTIVE;

    // ─── Created At ───────────────────────────────────────────────────────────

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // ─── Convenience Getters ──────────────────────────────────────────────────

    @Transient
    public Long getUserId() {
        return user != null ? user.getId() : null;
    }

    @Transient
    public String getUserName() {
        return user != null ? user.getName() : null;
    }

    @Transient
    public String getUserDepartment() {
        return user != null ? user.getDepartment() : null;
    }
}