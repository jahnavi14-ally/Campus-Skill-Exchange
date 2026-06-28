package com.campus.skillportal.repository;

import com.campus.skillportal.model.Skill;
import com.campus.skillportal.model.Skill.SkillType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {

    List<Skill> findByUser_Id(Long userId);

    List<Skill> findByUser_IdAndSkillType(Long userId, SkillType skillType);

    List<Skill> findBySkillType(SkillType skillType);

    List<Skill> findByCategory(String category);

    @Query("SELECT s FROM Skill s WHERE s.skillType = :skillType " +
           "AND LOWER(s.name) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<Skill> searchSkillsByTypeAndKeyword(@Param("skillType") SkillType skillType,
                                             @Param("keyword") String keyword);

    @Query("SELECT DISTINCT s.category FROM Skill s WHERE s.category IS NOT NULL ORDER BY s.category")
    List<String> findDistinctCategories();

    @Query("SELECT s FROM Skill s WHERE s.skillType = 'OFFERED' AND s.user.id != :userId " +
           "AND LOWER(s.name) IN (SELECT LOWER(w.name) FROM Skill w WHERE w.skillType = 'WANTED' AND w.user.id = :userId)")
    List<Skill> findMatchingOfferedSkillsForUser(@Param("userId") Long userId);

    @Query("SELECT s FROM Skill s WHERE s.skillType = 'WANTED' AND s.user.id != :userId " +
           "AND LOWER(s.name) IN (SELECT LOWER(o.name) FROM Skill o WHERE o.skillType = 'OFFERED' AND o.user.id = :userId)")
    List<Skill> findMatchingWantedSkillsForUser(@Param("userId") Long userId);
}