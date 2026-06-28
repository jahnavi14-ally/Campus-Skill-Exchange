package com.campus.skillportal.repository;

import com.campus.skillportal.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    List<User> findByDepartment(String department);

    @Query("SELECT u FROM User u WHERE LOWER(u.name) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
           "OR LOWER(u.department) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    List<User> searchUsers(@Param("keyword") String keyword);

    @Query("SELECT DISTINCT u FROM User u JOIN u.skills s WHERE s.skillType = 'OFFERED' " +
           "AND LOWER(s.name) LIKE LOWER(CONCAT('%', :skillName, '%'))")
    List<User> findUsersByOfferedSkill(@Param("skillName") String skillName);
}