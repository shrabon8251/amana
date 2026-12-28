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
import java.util.UUID;

/** One audit trail entry. Denied attempts are logged too — the log call runs
 *  in its own transaction so it survives the 403 that follows it. */
@Entity
@Table(name = "audit_entries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditEntry {

    public enum Outcome { ALLOWED, DENIED, INFO }

    @Id
    private String id;
    private String familyId;
    private String actorId;
    private String actorName;
    private String action;
    private String resourceType;
    private String resourceId;
    private String resourceTitle;

    @Enumerated(EnumType.STRING)
    private Outcome outcome;

    @Lob
    private String detail;

    private Instant timestamp;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        if (timestamp == null) timestamp = Instant.now();
    }
}
