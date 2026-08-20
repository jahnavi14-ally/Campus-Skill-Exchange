package com.campus.skillportal.service;

import com.campus.skillportal.model.Skill;
import com.campus.skillportal.model.Skill.SkillStatus;
import com.campus.skillportal.model.Skill.SkillType;
import com.campus.skillportal.model.User;
import com.campus.skillportal.repository.SkillRepository;
import com.campus.skillportal.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SkillService {

    private final SkillRepository skillRepository;
    private final UserRepository userRepository;


    // ═══════════════════════════════════════════════════════════════════════════
    // CREATE SKILL
    // ═══════════════════════════════════════════════════════════════════════════

    @Transactional
    public Skill addSkill(
            Long userId,
            String name,
            String category,
            String description,
            SkillType skillType,
            Skill.ProficiencyLevel proficiencyLevel
    ) {

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "User not found: " + userId
                        )
                );

        Skill skill = Skill.builder()
                .user(user)
                .name(name)
                .category(category)
                .description(description)
                .skillType(skillType)
                .proficiencyLevel(proficiencyLevel)
                .status(SkillStatus.ACTIVE)
                .build();

        return skillRepository.save(skill);
    }


    // ═══════════════════════════════════════════════════════════════════════════
    // READ
    // ═══════════════════════════════════════════════════════════════════════════

    /*
     * Get ALL ACTIVE skills.
     *
     * Important:
     * Inactive skills should not appear in the normal application UI.
     */
    public List<Skill> getAllSkills() {

        return skillRepository.findByStatus(
                SkillStatus.ACTIVE
        );
    }


    // ─── Get all active skills of a user ──────────────────────────────────────

    public List<Skill> getSkillsByUser(Long userId) {

        return skillRepository.findByUser_IdAndStatus(
                userId,
                SkillStatus.ACTIVE
        );
    }


    // ─── Get active skills by user and type ───────────────────────────────────

    public List<Skill> getSkillsByUserAndType(
            Long userId,
            SkillType skillType
    ) {

        return skillRepository.findByUser_IdAndSkillTypeAndStatus(
                userId,
                skillType,
                SkillStatus.ACTIVE
        );
    }


    // ─── Get active skills by type ────────────────────────────────────────────

    public List<Skill> getSkillsByType(
            SkillType skillType
    ) {

        return skillRepository.findBySkillTypeAndStatus(
                skillType,
                SkillStatus.ACTIVE
        );
    }


    // ─── Get active skills by category ────────────────────────────────────────

    public List<Skill> getSkillsByCategory(
            String category
    ) {

        return skillRepository.findByCategoryAndStatus(
                category,
                SkillStatus.ACTIVE
        );
    }


    // ─── Get categories ───────────────────────────────────────────────────────

    public List<String> getAllCategories() {

        return skillRepository.findDistinctCategories();
    }


    // ─── Get skill by ID ─────────────────────────────────────────────────────

    public Skill getSkillById(Long skillId) {

        return skillRepository.findById(skillId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Skill not found: " + skillId
                        )
                );
    }


    // ═══════════════════════════════════════════════════════════════════════════
    // SEARCH
    // ═══════════════════════════════════════════════════════════════════════════

    public List<Skill> searchSkills(
            SkillType skillType,
            String keyword
    ) {

        /*
         * If there is no keyword, return active skills.
         */
        if (keyword == null || keyword.isBlank()) {

            if (skillType != null) {

                return skillRepository.findBySkillTypeAndStatus(
                        skillType,
                        SkillStatus.ACTIVE
                );
            }

            return skillRepository.findByStatus(
                    SkillStatus.ACTIVE
            );
        }

        /*
         * Search active skills by:
         * - skill name
         * - category
         * - description
         *
         * The repository handles the optional skill type.
         */
        return skillRepository.searchSkills(
                skillType,
                keyword.trim()
        );
    }


    // ═══════════════════════════════════════════════════════════════════════════
    // UPDATE
    // ═══════════════════════════════════════════════════════════════════════════

    @Transactional
    public Skill updateSkill(
            Long skillId,
            Long requestingUserId,
            String name,
            String category,
            String description,
            SkillType skillType,
            Skill.ProficiencyLevel proficiencyLevel
    ) {

        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Skill not found: " + skillId
                        )
                );


        // ─── Ownership Check ──────────────────────────────────────────────────

        if (!skill.getUserId().equals(requestingUserId)) {

            throw new SecurityException(
                    "You do not own this skill"
            );
        }


        // ─── Prevent updating an inactive skill ───────────────────────────────

        if (skill.getStatus() == SkillStatus.INACTIVE) {

            throw new IllegalArgumentException(
                    "Cannot update an inactive skill"
            );
        }


        // ─── Update fields ────────────────────────────────────────────────────

        if (name != null) {
            skill.setName(name);
        }

        if (category != null) {
            skill.setCategory(category);
        }

        if (description != null) {
            skill.setDescription(description);
        }

        if (skillType != null) {
            skill.setSkillType(skillType);
        }

        if (proficiencyLevel != null) {
            skill.setProficiencyLevel(proficiencyLevel);
        }


        return skillRepository.save(skill);
    }


    // ═══════════════════════════════════════════════════════════════════════════
    // DELETE / DEACTIVATE
    // ═══════════════════════════════════════════════════════════════════════════

    @Transactional
    public void deleteSkill(
            Long skillId,
            Long requestingUserId
    ) {

        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Skill not found: " + skillId
                        )
                );


        // ─── Ownership Check ──────────────────────────────────────────────────

        if (!skill.getUserId().equals(requestingUserId)) {

            throw new SecurityException(
                    "You do not own this skill"
            );
        }


        // ─── Already inactive ─────────────────────────────────────────────────

        if (skill.getStatus() == SkillStatus.INACTIVE) {

            throw new IllegalArgumentException(
                    "Skill is already inactive"
            );
        }


        /*
         * IMPORTANT:
         *
         * We DO NOT call:
         *
         * skillRepository.delete(skill);
         *
         * because exchange_requests may still reference this skill.
         *
         * Instead we perform a SOFT DELETE.
         */
        skill.setStatus(SkillStatus.INACTIVE);

        skillRepository.save(skill);
    }
}