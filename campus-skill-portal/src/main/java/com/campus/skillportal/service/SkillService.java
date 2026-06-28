package com.campus.skillportal.service;

import com.campus.skillportal.model.Skill;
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

    // ─── Create Skill ─────────────────────────────────────────────────────────

    @Transactional
    public Skill addSkill(Long userId, String name, String category, String description,
                          SkillType skillType, Skill.ProficiencyLevel proficiencyLevel) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        Skill skill = Skill.builder()
                .user(user)
                .name(name)
                .category(category)
                .description(description)
                .skillType(skillType)
                .proficiencyLevel(proficiencyLevel)
                .build();

        return skillRepository.save(skill);
    }

    // ─── Read ─────────────────────────────────────────────────────────────────

    public List<Skill> getAllSkills() {
        return skillRepository.findAll();
    }

    public List<Skill> getSkillsByUser(Long userId) {
        return skillRepository.findByUser_Id(userId);
    }

    public List<Skill> getSkillsByUserAndType(Long userId, SkillType skillType) {
        return skillRepository.findByUser_IdAndSkillType(userId, skillType);
    }

    public List<Skill> getSkillsByType(SkillType skillType) {
        return skillRepository.findBySkillType(skillType);
    }

    public List<Skill> getSkillsByCategory(String category) {
        return skillRepository.findByCategory(category);
    }

    public List<String> getAllCategories() {
        return skillRepository.findDistinctCategories();
    }

    public Skill getSkillById(Long skillId) {
        return skillRepository.findById(skillId)
                .orElseThrow(() -> new IllegalArgumentException("Skill not found: " + skillId));
    }

    public List<Skill> searchSkills(SkillType skillType, String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return skillType != null ? skillRepository.findBySkillType(skillType) : skillRepository.findAll();
        }
        return skillType != null
                ? skillRepository.searchSkillsByTypeAndKeyword(skillType, keyword)
                : skillRepository.searchSkillsByTypeAndKeyword(null, keyword);
    }

    // ─── Update Skill ─────────────────────────────────────────────────────────

    @Transactional
    public Skill updateSkill(Long skillId, Long requestingUserId, String name, String category,
                             String description, SkillType skillType,
                             Skill.ProficiencyLevel proficiencyLevel) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new IllegalArgumentException("Skill not found: " + skillId));

        if (!skill.getUserId().equals(requestingUserId)) {
            throw new SecurityException("You do not own this skill");
        }

        if (name != null) skill.setName(name);
        if (category != null) skill.setCategory(category);
        if (description != null) skill.setDescription(description);
        if (skillType != null) skill.setSkillType(skillType);
        if (proficiencyLevel != null) skill.setProficiencyLevel(proficiencyLevel);

        return skillRepository.save(skill);
    }

    // ─── Delete Skill ─────────────────────────────────────────────────────────

    @Transactional
    public void deleteSkill(Long skillId, Long requestingUserId) {
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new IllegalArgumentException("Skill not found: " + skillId));

        if (!skill.getUserId().equals(requestingUserId)) {
            throw new SecurityException("You do not own this skill");
        }

        skillRepository.delete(skill);
    }
}