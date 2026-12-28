package bd.amana.repository;

import bd.amana.domain.ActionTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ActionTaskRepository extends JpaRepository<ActionTask, String> {
    List<ActionTask> findByFamilyIdAndScenarioIdOrderBySortOrderAsc(String familyId, ActionTask.Scenario scenarioId);

    Optional<ActionTask> findByIdAndFamilyId(String id, String familyId);

    boolean existsByFamilyIdAndScenarioId(String familyId, ActionTask.Scenario scenarioId);
}
