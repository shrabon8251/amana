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

/** In-app notification, addressed to one user. */
@Entity
@Table(name = "notifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppNotification {

    public enum Kind { INVITATION, ACCESS_REQUEST, PERMISSION_CHANGE, EXPIRY_REMINDER, CHECKIN_REMINDER }

    @Id
    private String id;
    private String familyId;
    private String recipientId;

    @Enumerated(EnumType.STRING)
    private Kind kind;

    private String titleEn;
    private String titleBn;

    @Lob
    private String bodyEn;

    @Lob
    private String bodyBn;

    private boolean readFlag;
    private Instant createdAt;
    private String linkScreen;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        if (createdAt == null) createdAt = Instant.now();
    }
}
