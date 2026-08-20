package com.campus.skillportal.repository;

import com.campus.skillportal.model.Skill;
import com.campus.skillportal.model.Skill.SkillType;
import com.campus.skillportal.model.Skill.SkillStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {

    // ─── User Skills ──────────────────────────────────────────────────────────

    List<Skill> findByUser_Id(Long userId);

    List<Skill> findByUser_IdAndSkillType(
            Long userId,
            SkillType skillType
    );

    // ─── Active User Skills ──────────────────────────────────────────────────

    List<Skill> findByUser_IdAndStatus(
            Long userId,
            SkillStatus status
    );

    List<Skill> findByUser_IdAndSkillTypeAndStatus(
            Long userId,
            SkillType skillType,
            SkillStatus status
    );

    // ─── Skills By Type ───────────────────────────────────────────────────────

    List<Skill> findBySkillType(SkillType skillType);

    List<Skill> findBySkillTypeAndStatus(
            SkillType skillType,
            SkillStatus status
    );

    // ─── Skills By Category ──────────────────────────────────────────────────

    List<Skill> findByCategory(String category);

    List<Skill> findByCategoryAndStatus(
            String category,
            SkillStatus status
    );

    // ─── Search ───────────────────────────────────────────────────────────────

    @Query("""
        SELECT s
        FROM Skill s
        WHERE s.status = 'ACTIVE'
        AND (
            :skillType IS NULL
            OR s.skillType = :skillType
        )
        AND (
            LOWER(s.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(COALESCE(s.category, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(COALESCE(s.description, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
        )
        """)
    List<Skill> searchSkills(
            @Param("skillType") SkillType skillType,
            @Param("keyword") String keyword
    );

    // ─── Categories ───────────────────────────────────────────────────────────

    @Query("""
        SELECT DISTINCT s.category
        FROM Skill s
        WHERE s.category IS NOT NULL
        AND s.status = 'ACTIVE'
        ORDER BY s.category
        """)
    List<String> findDistinctCategories();

    // ─── Matching ─────────────────────────────────────────────────────────────

    /*
     * Find ACTIVE skills offered by other users
     * that match skills the current user wants.
     */
    @Query("""
        SELECT s
        FROM Skill s
        WHERE s.skillType = 'OFFERED'
        AND s.status = 'ACTIVE'
        AND s.user.id != :userId
        AND LOWER(s.name) IN (
            SELECT LOWER(w.name)
            FROM Skill w
            WHERE w.skillType = 'WANTED'
            AND w.status = 'ACTIVE'
            AND w.user.id = :userId
        )
        """)
    List<Skill> findMatchingOfferedSkillsForUser(
            @Param("userId") Long userId
    );

    /*
     * Find ACTIVE skills wanted by other users
     * that match skills the current user offers.
     */
    @Query("""
        SELECT s
        FROM Skill s
        WHERE s.skillType = 'WANTED'
        AND s.status = 'ACTIVE'
        AND s.user.id != :userId
        AND LOWER(s.name) IN (
            SELECT LOWER(o.name)
            FROM Skill o
            WHERE o.skillType = 'OFFERED'
            AND o.status = 'ACTIVE'
            AND o.user.id = :userId
        )
        """)
    List<Skill> findMatchingWantedSkillsForUser(
            @Param("userId") Long userId
    );

    // ─── Active Skills ───────────────────────────────────────────────────────

    List<Skill> findByStatus(SkillStatus status);
}