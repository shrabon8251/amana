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
import java.util.UUID;

/** One check-in row per family. A missed check-in is only a signal for
 *  reminders and human review — it NEVER triggers an automatic data release. */
@Entity
@Table(name = "check_ins")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CheckIn {

    public enum State { OK, REMINDER_SENT, GRACE_PERIOD, HUMAN_REVIEW }

    @Id
    private String id;
    private String familyId;
    private String ownerId;
    private Instant lastCheckInAt;
    private Instant nextReminderAt;

    @Enumerated(EnumType.STRING)
    private State state;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        if (state == null) state = State.OK;
    }
}
