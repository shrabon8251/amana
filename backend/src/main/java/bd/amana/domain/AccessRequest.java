package bd.amana.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Lob;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

/** A member's request to see a record they cannot see. Human review only —
 *  approval creates a 7-day VIEW grant, denial keeps the record blocked. */
@Entity
@Table(name = "access_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccessRequest {

    public enum Status { PENDING, APPROVED, DENIED }

    @Id
    private String id;
    private String familyId;
    private String recordId;
    private String recordTitle;
    private String requesterId;
    private String requesterName;

    @Lob
    private String reason;

    @Enumerated(EnumType.STRING)
    private Status status;

    private String reviewedBy;
    private Instant reviewedAt;
    private LocalDate grantExpiresAt;
    private Instant createdAt;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        if (createdAt == null) createdAt = Instant.now();
        if (status == null) status = Status.PENDING;
    }
}
