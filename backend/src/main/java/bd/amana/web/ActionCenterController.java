package bd.amana.web;

import bd.amana.dto.ApiDtos.ChecklistDto;
import bd.amana.dto.ApiDtos.ScenarioDto;
import bd.amana.dto.RequestDtos.UpdateTaskRequest;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.ActionCenterService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/action-center/scenarios")
@RequiredArgsConstructor
public class ActionCenterController {

    private final ActionCenterService actionCenterService;

    @GetMapping
    List<ScenarioDto> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return actionCenterService.listScenarios();
    }

    @GetMapping("/{scenarioId}")
    ChecklistDto get(@AuthenticationPrincipal AuthenticatedUser user,
                     @PathVariable String scenarioId) {
        return actionCenterService.getChecklist(user, scenarioId);
    }

    @PutMapping("/{scenarioId}/tasks/{taskId}")
    ChecklistDto updateTask(@AuthenticationPrincipal AuthenticatedUser user,
                            @PathVariable String scenarioId,
                            @PathVariable String taskId,
                            @Valid @RequestBody UpdateTaskRequest req) {
        return actionCenterService.updateTask(user, scenarioId, taskId, req);
    }
}
