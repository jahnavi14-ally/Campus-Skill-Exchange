package com.campus.skillportal.controller;

import com.campus.skillportal.model.ExchangeRequest;
import com.campus.skillportal.model.ExchangeRequest.Status;
import com.campus.skillportal.model.User;
import com.campus.skillportal.service.AuthService;
import com.campus.skillportal.service.ExchangeService;
import jakarta.validation.Valid;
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
@RequestMapping("/api/exchanges")
@RequiredArgsConstructor
public class ExchangeController {

    private final ExchangeService exchangeService;
    private final AuthService authService;

    // ─── POST Create Exchange Request ─────────────────────────────────────────

    @PostMapping
    public ResponseEntity<?> createExchange(@Valid @RequestBody ExchangeRequest req) {
        try {
            User currentUser = authService.getCurrentUser();
            ExchangeRequest created = exchangeService.createExchangeRequest(
                    currentUser.getId(),
                    req.getReceiver().getId(),
                    req.getOfferedSkill() != null ? req.getOfferedSkill().getId() : null,
                    req.getWantedSkill() != null ? req.getWantedSkill().getId() : null,
                    req.getMessage()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<?> createExchangeViaDto(@Valid @RequestBody CreateExchangeDto dto) {
        try {
            User currentUser = authService.getCurrentUser();
            ExchangeRequest created = exchangeService.createExchangeRequest(
                    currentUser.getId(),
                    dto.getReceiverId(),
                    dto.getOfferedSkillId(),
                    dto.getWantedSkillId(),
                    dto.getMessage()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        }
    }

    // ─── GET All My Exchanges ─────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<List<ExchangeRequest>> getAllMyExchanges(
            @RequestParam(required = false) Status status) {
        User currentUser = authService.getCurrentUser();
        if (status != null) {
            return ResponseEntity.ok(exchangeService.getExchangesByStatus(currentUser.getId(), status));
        }
        return ResponseEntity.ok(exchangeService.getAllExchangesForUser(currentUser.getId()));
    }

    // ─── GET Sent Requests ────────────────────────────────────────────────────

    @GetMapping("/sent")
    public ResponseEntity<List<ExchangeRequest>> getSentRequests() {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(exchangeService.getSentRequests(currentUser.getId()));
    }

    // ─── GET Received Requests ────────────────────────────────────────────────

    @GetMapping("/received")
    public ResponseEntity<List<ExchangeRequest>> getReceivedRequests() {
        User currentUser = authService.getCurrentUser();
        return ResponseEntity.ok(exchangeService.getReceivedRequests(currentUser.getId()));
    }

    // ─── GET Exchange by ID ───────────────────────────────────────────────────

    @GetMapping("/{exchangeId}")
    public ResponseEntity<?> getExchangeById(@PathVariable Long exchangeId) {
        try {
            ExchangeRequest exchange = exchangeService.getExchangeById(exchangeId);
            User currentUser = authService.getCurrentUser();
            Long uid = currentUser.getId();
            boolean isParticipant = exchange.getRequester().getId().equals(uid)
                    || exchange.getReceiver().getId().equals(uid);
            if (!isParticipant) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Access denied"));
            }
            return ResponseEntity.ok(exchange);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ─── PATCH Accept ─────────────────────────────────────────────────────────

    @PatchMapping("/{exchangeId}/accept")
    public ResponseEntity<?> acceptRequest(@PathVariable Long exchangeId) {
        try {
            User currentUser = authService.getCurrentUser();
            ExchangeRequest updated = exchangeService.acceptRequest(exchangeId, currentUser.getId());
            return ResponseEntity.ok(updated);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ─── PATCH Reject ─────────────────────────────────────────────────────────

    @PatchMapping("/{exchangeId}/reject")
    public ResponseEntity<?> rejectRequest(@PathVariable Long exchangeId) {
        try {
            User currentUser = authService.getCurrentUser();
            ExchangeRequest updated = exchangeService.rejectRequest(exchangeId, currentUser.getId());
            return ResponseEntity.ok(updated);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ─── PATCH Complete ───────────────────────────────────────────────────────

    @PatchMapping("/{exchangeId}/complete")
    public ResponseEntity<?> completeRequest(@PathVariable Long exchangeId) {
        try {
            User currentUser = authService.getCurrentUser();
            ExchangeRequest updated = exchangeService.completeRequest(exchangeId, currentUser.getId());
            return ResponseEntity.ok(updated);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ─── PATCH Cancel ─────────────────────────────────────────────────────────

    @PatchMapping("/{exchangeId}/cancel")
    public ResponseEntity<?> cancelRequest(@PathVariable Long exchangeId) {
        try {
            User currentUser = authService.getCurrentUser();
            ExchangeRequest updated = exchangeService.cancelRequest(exchangeId, currentUser.getId());
            return ResponseEntity.ok(updated);
        } catch (SecurityException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ─── DELETE Exchange ──────────────────────────────────────────────────────

    @DeleteMapping("/{exchangeId}")
    public ResponseEntity<?> deleteExchange(@PathVariable Long exchangeId) {
        try {
            User currentUser = authService.getCurrentUser();
            ExchangeRequest exchange = exchangeService.getExchangeById(exchangeId);
            if (!exchange.getRequester().getId().equals(currentUser.getId())) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Only the requester can delete an exchange request"));
            }
            return ResponseEntity.ok(Map.of("message", "Exchange request deleted"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // ─── DTO ──────────────────────────────────────────────────────────────────

    @Data
    public static class CreateExchangeDto {
        @NotNull(message = "Receiver ID is required")
        private Long receiverId;

        private Long offeredSkillId;
        private Long wantedSkillId;

        @Size(max = 500)
        private String message;
    }
}