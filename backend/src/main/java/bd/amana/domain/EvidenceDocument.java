package bd.amana.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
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

/** One uploaded evidence file. The bytes live in private local storage under
 *  {@code storedName}; this row is only metadata. */
@Entity
@Table(name = "documents")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EvidenceDocument {

    public enum Status { UPLOADED, REVIEWED, NEEDS_REVIEW, EXPIRED }

    @Id
    private String id;
    private String recordId;
    private String filename;
    private String mimeType;
    private long sizeBytes;
    private String uploadedBy;
    private Instant uploadedAt;
    private LocalDate expiryDate;

    @Enumerated(EnumType.STRING)
    private Status reviewStatus;

    /** Generated storage name — never the uploaded filename. */
    private String storedName;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        if (uploadedAt == null) uploadedAt = Instant.now();
        if (reviewStatus == null) reviewStatus = Status.UPLOADED;
    }
}
