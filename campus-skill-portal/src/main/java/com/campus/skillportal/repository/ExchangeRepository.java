package com.campus.skillportal.repository;

import com.campus.skillportal.model.ExchangeRequest;
import com.campus.skillportal.model.ExchangeRequest.Status;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExchangeRepository extends JpaRepository<ExchangeRequest, Long> {

    List<ExchangeRequest> findByRequesterId(Long requesterId);

    List<ExchangeRequest> findByReceiverId(Long receiverId);

    List<ExchangeRequest> findByRequesterIdAndStatus(Long requesterId, Status status);

    List<ExchangeRequest> findByReceiverIdAndStatus(Long receiverId, Status status);

    @Query("SELECT e FROM ExchangeRequest e WHERE e.requester.id = :userId OR e.receiver.id = :userId")
    List<ExchangeRequest> findAllByUserId(@Param("userId") Long userId);

    @Query("SELECT e FROM ExchangeRequest e WHERE (e.requester.id = :userId OR e.receiver.id = :userId) AND e.status = :status")
    List<ExchangeRequest> findAllByUserIdAndStatus(@Param("userId") Long userId, @Param("status") Status status);

    @Query("SELECT COUNT(e) FROM ExchangeRequest e WHERE e.requester.id = :requesterId " +
           "AND e.receiver.id = :receiverId AND e.status = 'PENDING'")
    long countPendingBetweenUsers(@Param("requesterId") Long requesterId, @Param("receiverId") Long receiverId);

    boolean existsByRequesterIdAndReceiverIdAndOfferedSkillIdAndStatus(
            Long requesterId, Long receiverId, Long offeredSkillId, Status status);
}