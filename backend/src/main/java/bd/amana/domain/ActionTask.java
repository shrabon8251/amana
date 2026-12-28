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

import java.time.LocalDate;
import java.util.UUID;

/** One step in a scenario checklist (Action Center). Seeded per family on
 *  first use — the scenario metadata itself lives in code (ActionCenterService). */
@Entity
@Table(name = "action_tasks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ActionTask {

    public enum Scenario { UNAVAILABLE, HOSPITAL, DEATH }
    public enum Status { TODO, DOING, DONE }

    @Id
    private String id;
    private String familyId;

    @Enumerated(EnumType.STRING)
    private Scenario scenarioId;

    private String titleEn;
    private String titleBn;

    @Lob
    private String detailEn;

    @Lob
    private String detailBn;

    private String assigneeId;
    private String assigneeName;

    @Enumerated(EnumType.STRING)
    private Status status;

    @Lob
    private String notes;

    private LocalDate dueDate;

    /** Display order inside the scenario checklist. */
    private int sortOrder;

    @PrePersist
    void prePersist() {
        if (id == null) id = UUID.randomUUID().toString();
        if (status == null) status = Status.TODO;
    }
}
