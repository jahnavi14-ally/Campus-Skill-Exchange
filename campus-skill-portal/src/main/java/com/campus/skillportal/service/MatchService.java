package com.campus.skillportal.service;

import com.campus.skillportal.model.Skill;
import com.campus.skillportal.model.User;
import com.campus.skillportal.repository.SkillRepository;
import com.campus.skillportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MatchService {

    private final SkillRepository skillRepository;
    private final UserRepository userRepository;

    public record MatchSkill(
            Long id,
            String name
    ) {}

    public record MatchResult(
            Long userId,
            String userName,
            String userEmail,
            String department,
            Integer year,
            String bio,
            List<MatchSkill> theyCanTeachYou,
            List<MatchSkill> youCanTeachThem,
            int matchScore
    ) {}

    public List<MatchResult> findMutualMatches(Long userId) {

        User me = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        List<Skill> myOfferedSkills =
                skillRepository.findByUser_IdAndSkillType(userId, Skill.SkillType.OFFERED);

        List<Skill> myWantedSkills =
                skillRepository.findByUser_IdAndSkillType(userId, Skill.SkillType.WANTED);

        Map<String, Skill> offeredMap = myOfferedSkills.stream()
                .collect(Collectors.toMap(
                        s -> s.getName().toLowerCase(),
                        s -> s,
                        (a, b) -> a));

        Map<String, Skill> wantedMap = myWantedSkills.stream()
                .collect(Collectors.toMap(
                        s -> s.getName().toLowerCase(),
                        s -> s,
                        (a, b) -> a));

        if (offeredMap.isEmpty() && wantedMap.isEmpty()) {
            return Collections.emptyList();
        }

        List<MatchResult> matches = new ArrayList<>();

        List<User> otherUsers = userRepository.findAll().stream()
                .filter(u -> !u.getId().equals(userId))
                .toList();

        for (User other : otherUsers) {

            List<Skill> otherOffered =
                    skillRepository.findByUser_IdAndSkillType(other.getId(), Skill.SkillType.OFFERED);

            List<Skill> otherWanted =
                    skillRepository.findByUser_IdAndSkillType(other.getId(), Skill.SkillType.WANTED);

            List<MatchSkill> theyCanTeachMe = new ArrayList<>();

            for (Skill s : otherOffered) {
                if (wantedMap.containsKey(s.getName().toLowerCase())) {
                    theyCanTeachMe.add(new MatchSkill(
                            s.getId(),
                            s.getName()
                    ));
                }
            }

            List<MatchSkill> iCanTeachThem = new ArrayList<>();

            for (Skill s : otherWanted) {
                Skill mine = offeredMap.get(s.getName().toLowerCase());
                if (mine != null) {
                    iCanTeachThem.add(new MatchSkill(
                            mine.getId(),
                            mine.getName()
                    ));
                }
            }

            int score = theyCanTeachMe.size() + iCanTeachThem.size();

            if (score > 0) {
                matches.add(new MatchResult(
                        other.getId(),
                        other.getName(),
                        other.getEmail(),
                        other.getDepartment(),
                        other.getYear(),
                        other.getBio(),
                        theyCanTeachMe,
                        iCanTeachThem,
                        score
                ));
            }
        }

        matches.sort(Comparator.comparingInt(MatchResult::matchScore).reversed());

        return matches;
    }

    public List<User> findUsersOfferingSkill(String skillName) {
        return userRepository.findUsersByOfferedSkill(skillName);
    }

    public List<String> getSuggestedSkillsForUser(Long userId) {

        User me = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + userId));

        Set<String> mySkillNames = skillRepository.findByUser_Id(userId).stream()
                .map(s -> s.getName().toLowerCase())
                .collect(Collectors.toSet());

        return userRepository.findByDepartment(me.getDepartment()).stream()
                .filter(u -> !u.getId().equals(userId))
                .flatMap(u -> skillRepository
                        .findByUser_IdAndSkillType(u.getId(), Skill.SkillType.OFFERED)
                        .stream())
                .map(Skill::getName)
                .filter(name -> !mySkillNames.contains(name.toLowerCase()))
                .distinct()
                .limit(10)
                .collect(Collectors.toList());
    }

}