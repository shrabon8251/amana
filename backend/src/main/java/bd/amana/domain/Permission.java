package bd.amana.domain;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import java.util.UUID;

/** A record-level grant: member X may do these actions on record Y.
 *  A grant is live only while not revoked and not expired. */
@Entity
@Table(name = "permissions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Permission {

    @Id
    private String id;
    private String recordId;
    private String memberId;
    private String memberName;
    private String grantedBy;
    private Instant grantedAt;
    private LocalDate expiresAt;
    private Instant revokedAt;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "permission_actions", joinColumns = @JoinColumn(name = "permission_id"))
    @Column(name = "action")
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private Set<PermissionAction> actions = new HashSet<>();

    /** Live = not revoked and (no expiry or expiry today-or-later). */
    public boolean isLive() {
        if (revokedAt != null) return false;
        return expiresAt == null || !expiresAt.isBefore(LocalDate.now());
    }

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        if (grantedAt == null) grantedAt = Instant.now();
    }
}
