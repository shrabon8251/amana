package bd.amana.dto;

import bd.amana.domain.AccessRequest;
import bd.amana.domain.ActionTask;
import bd.amana.domain.PermissionAction;
import bd.amana.domain.RecordCategory;
import bd.amana.domain.RecordStatus;
import bd.amana.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

/** Request shapes — Bean Validation annotations do the checking, so no
 *  hand-written validation code exists anywhere in the services. */
public final class RequestDtos {

    public record AskDemoAiRequest(
            @NotBlank @Size(max = 1000) String question,
            @NotNull @Size(max = 3) List<@NotBlank @Size(max = 1200) String> records) {
    }

    private RequestDtos() {
    }

    public record RegisterRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            String phone,
            @NotBlank @Size(min = 8, message = "password must be at least 8 characters") String password) {
    }

    public record LoginRequest(
            @NotBlank @Email String email,
            @NotBlank String password) {
    }

    public record OtpRequest(@NotBlank String identifier) {
    }

    public record OtpVerifyRequest(@NotBlank String identifier, @NotBlank String otp) {
    }

    public record UpdateProfileRequest(
            String name,
            String phone,
            @Pattern(regexp = "en|bn", message = "language must be en or bn") String language) {
    }

    public record InviteRequest(
            @NotBlank @Email String email,
            @NotBlank String name,
            @NotBlank String relationship,
            @NotNull Role role) {
    }

    public record EmergencyContactRequest(
            @NotBlank String name,
            @NotBlank String phone,
            String email,
            @NotBlank String relationship) {
    }

    public record CreateRecordRequest(
            @NotNull RecordCategory category,
            @NotBlank String title,
            @NotBlank String description,
            String reference,
            String locationHint,
            Boolean privateByChoice,
            String notes) {
    }

    /** All fields optional — only the supplied ones are applied. */
    public record UpdateRecordRequest(
            RecordCategory category,
            String title,
            String description,
            String reference,
            String locationHint,
            Boolean privateByChoice,
            String notes,
            RecordStatus status) {
    }

    public record GrantPermissionRequest(
            @NotBlank String recordId,
            @NotBlank String memberId,
            @NotEmpty Set<PermissionAction> actions,
            LocalDate expiresAt) {
    }

    public record ReviewAccessRequestRequest(@NotNull AccessRequest.Status decision) {
    }

    public record UpdateTaskRequest(
            ActionTask.Status status,
            String assigneeId,
            String notes) {
    }

    public record AskAiRequest(
            @NotBlank String question,
            String conversationId) {
    }
}
