package com.campus.skillportal.service;

import com.campus.skillportal.model.ExchangeRequest;
import com.campus.skillportal.model.ExchangeRequest.Status;
import com.campus.skillportal.model.Skill;
import com.campus.skillportal.model.User;
import com.campus.skillportal.repository.ExchangeRepository;
import com.campus.skillportal.repository.SkillRepository;
import com.campus.skillportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ExchangeService {

    private final ExchangeRepository exchangeRepository;
    private final UserRepository userRepository;
    private final SkillRepository skillRepository;

    // ─── Create Exchange Request ──────────────────────────────────────────────

    @Transactional
    public ExchangeRequest createExchangeRequest(Long requesterId, Long receiverId,
                                                  Long offeredSkillId, Long wantedSkillId,
                                                  String message) {
        if (requesterId.equals(receiverId)) {
            throw new IllegalArgumentException("Cannot send an exchange request to yourself");
        }

        User requester = userRepository.findById(requesterId)
                .orElseThrow(() -> new IllegalArgumentException("Requester not found: " + requesterId));
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new IllegalArgumentException("Receiver not found: " + receiverId));

        // Validate offered skill belongs to requester
        Skill offeredSkill = null;
        if (offeredSkillId != null) {
            offeredSkill = skillRepository.findById(offeredSkillId)
                    .orElseThrow(() -> new IllegalArgumentException("Offered skill not found: " + offeredSkillId));
            if (!offeredSkill.getUserId().equals(requesterId)) {
                throw new SecurityException("Offered skill does not belong to requester");
            }
        }

        // Validate wanted skill belongs to receiver
        Skill wantedSkill = null;
        if (wantedSkillId != null) {
            wantedSkill = skillRepository.findById(wantedSkillId)
                    .orElseThrow(() -> new IllegalArgumentException("Wanted skill not found: " + wantedSkillId));
        }

        // Check for duplicate pending request
        if (offeredSkillId != null &&
            exchangeRepository.existsByRequesterIdAndReceiverIdAndOfferedSkillIdAndStatus(
                    requesterId, receiverId, offeredSkillId, Status.PENDING)) {
            throw new IllegalStateException("A pending request with this skill already exists");
        }

        ExchangeRequest request = ExchangeRequest.builder()
                .requester(requester)
                .receiver(receiver)
                .offeredSkill(offeredSkill)
                .wantedSkill(wantedSkill)
                .message(message)
                .status(Status.PENDING)
                .build();

        return exchangeRepository.save(request);
    }

    // ─── Read ─────────────────────────────────────────────────────────────────

    public List<ExchangeRequest> getAllExchangesForUser(Long userId) {
        return exchangeRepository.findAllByUserId(userId);
    }

    public List<ExchangeRequest> getSentRequests(Long userId) {
        return exchangeRepository.findByRequesterId(userId);
    }

    public List<ExchangeRequest> getReceivedRequests(Long userId) {
        return exchangeRepository.findByReceiverId(userId);
    }

    public List<ExchangeRequest> getExchangesByStatus(Long userId, Status status) {
        return exchangeRepository.findAllByUserIdAndStatus(userId, status);
    }

    public ExchangeRequest getExchangeById(Long exchangeId) {
        return exchangeRepository.findById(exchangeId)
                .orElseThrow(() -> new IllegalArgumentException("Exchange request not found: " + exchangeId));
    }

    // ─── Accept Request ───────────────────────────────────────────────────────

    @Transactional
    public ExchangeRequest acceptRequest(Long exchangeId, Long receiverId) {
        ExchangeRequest request = getAndValidateReceiver(exchangeId, receiverId);
        if (request.getStatus() != Status.PENDING) {
            throw new IllegalStateException("Request is no longer pending: " + request.getStatus());
        }
        request.setStatus(Status.ACCEPTED);
        return exchangeRepository.save(request);
    }

    // ─── Reject Request ───────────────────────────────────────────────────────

    @Transactional
    public ExchangeRequest rejectRequest(Long exchangeId, Long receiverId) {
        ExchangeRequest request = getAndValidateReceiver(exchangeId, receiverId);
        if (request.getStatus() != Status.PENDING) {
            throw new IllegalStateException("Request is no longer pending: " + request.getStatus());
        }
        request.setStatus(Status.REJECTED);
        return exchangeRepository.save(request);
    }

    // ─── Complete Request ─────────────────────────────────────────────────────

    @Transactional
    public ExchangeRequest completeRequest(Long exchangeId, Long userId) {
        ExchangeRequest request = exchangeRepository.findById(exchangeId)
                .orElseThrow(() -> new IllegalArgumentException("Exchange not found: " + exchangeId));

        boolean isParticipant = request.getRequester().getId().equals(userId)
                || request.getReceiver().getId().equals(userId);
        if (!isParticipant) {
            throw new SecurityException("You are not part of this exchange");
        }
        if (request.getStatus() != Status.ACCEPTED) {
            throw new IllegalStateException("Only accepted exchanges can be completed");
        }
        request.setStatus(Status.COMPLETED);
        return exchangeRepository.save(request);
    }

    // ─── Cancel Request ───────────────────────────────────────────────────────

    @Transactional
    public ExchangeRequest cancelRequest(Long exchangeId, Long requesterId) {
        ExchangeRequest request = exchangeRepository.findById(exchangeId)
                .orElseThrow(() -> new IllegalArgumentException("Exchange not found: " + exchangeId));

        if (!request.getRequester().getId().equals(requesterId)) {
            throw new SecurityException("Only the requester can cancel this request");
        }
        if (request.getStatus() != Status.PENDING) {
            throw new IllegalStateException("Only pending requests can be cancelled");
        }
        request.setStatus(Status.CANCELLED);
        return exchangeRepository.save(request);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private ExchangeRequest getAndValidateReceiver(Long exchangeId, Long receiverId) {
        ExchangeRequest request = exchangeRepository.findById(exchangeId)
                .orElseThrow(() -> new IllegalArgumentException("Exchange not found: " + exchangeId));
        if (!request.getReceiver().getId().equals(receiverId)) {
            throw new SecurityException("Only the receiver can perform this action");
        }
        return request;
    }
}