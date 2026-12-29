package bd.amana.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Lob;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.UUID;

/** A family asset / information record (land, DPS, insurance, NID, ...). */
@Entity
@Table(name = "records")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecordEntity {

    @Id
    private String id;
    private String familyId;
    private String createdBy;

    @Enumerated(EnumType.STRING)
    private RecordCategory category;

    private boolean privateByChoice;

    private String title;

    @Lob
    private String description;

    private String reference;
    private String locationHint;

    @Lob
    private String notes;

    @Enumerated(EnumType.STRING)
    private RecordStatus status;

    private Instant createdAt;
    private Instant updatedAt;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
        if (status == null) status = RecordStatus.NEEDS_EVIDENCE;
    }

    @PreUpdate
    void preUpdate() {
        updatedAt = Instant.now();
    }
}
