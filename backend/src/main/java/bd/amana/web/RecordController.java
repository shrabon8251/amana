package bd.amana.web;

import bd.amana.domain.RecordCategory;
import bd.amana.domain.RecordStatus;
import bd.amana.dto.ApiDtos.RecordDto;
import bd.amana.dto.RequestDtos.CreateRecordRequest;
import bd.amana.dto.RequestDtos.UpdateRecordRequest;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.RecordService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/records")
@RequiredArgsConstructor
public class RecordController {

    private final RecordService recordService;

    /** Returns a plain array (the frontend expects Record[], not a page
     *  object). Optional page/size bound the result; default is 100 rows. */
    @GetMapping
    List<RecordDto> list(@AuthenticationPrincipal AuthenticatedUser user,
                         @RequestParam(required = false) RecordCategory category,
                         @RequestParam(required = false) RecordStatus status,
                         @RequestParam(defaultValue = "0") int page,
                         @RequestParam(defaultValue = "100") int size) {
        return recordService.listRecords(user, category, status, page, size).getContent();
    }

    @GetMapping("/{id}")
    RecordDto get(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable String id) {
        return recordService.getRecord(user, id);
    }

    @PostMapping
    ResponseEntity<RecordDto> create(@AuthenticationPrincipal AuthenticatedUser user,
                                     @Valid @RequestBody CreateRecordRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(recordService.createRecord(user, req));
    }

    @PutMapping("/{id}")
    RecordDto update(@AuthenticationPrincipal AuthenticatedUser user,
                     @PathVariable String id,
                     @Valid @RequestBody UpdateRecordRequest req) {
        return recordService.updateRecord(user, id, req);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> delete(@AuthenticationPrincipal AuthenticatedUser user,
                                @PathVariable String id) {
        recordService.deleteRecord(user, id);
        return ResponseEntity.noContent().build();
    }
}
