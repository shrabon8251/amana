package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.Family;
import bd.amana.domain.FamilyMember;
import bd.amana.domain.Invitation;
import bd.amana.domain.Role;
import bd.amana.domain.User;
import bd.amana.dto.ApiDtos.AuthResponseDto;
import bd.amana.dto.ApiDtos.UserDto;
import bd.amana.dto.RequestDtos.LoginRequest;
import bd.amana.dto.RequestDtos.OtpRequest;
import bd.amana.dto.RequestDtos.OtpVerifyRequest;
import bd.amana.dto.RequestDtos.RegisterRequest;
import bd.amana.dto.RequestDtos.UpdateProfileRequest;
import bd.amana.repository.FamilyMemberRepository;
import bd.amana.repository.FamilyRepository;
import bd.amana.repository.InvitationRepository;
import bd.amana.repository.UserRepository;
import bd.amana.security.AuthenticatedUser;
import bd.amana.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Registration, login, OTP login, profile. Every token is minted here and
 *  nowhere else. */
@Service
@RequiredArgsConstructor
@Transactional
public class AuthService {

    private final UserRepository users;
    private final FamilyRepository families;
    private final FamilyMemberRepository members;
    private final InvitationRepository invitations;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final OtpService otpService;
    private final AuditService audit;

    public AuthResponseDto register(RegisterRequest req) {
        if (users.existsByEmail(req.email())) {
            throw ApiException.badRequest("Email already registered.");
        }
        // Invited? Join the inviter's family instead of creating a new one.
        var invitation = invitations.findByEmailAndStatus(req.email(), Invitation.Status.PENDING);
        User user;
        if (invitation.isPresent()) {
            var inv = invitation.get();
            user = users.save(User.builder()
                    .name(req.name()).email(req.email()).phone(req.phone())
                    .passwordHash(passwordEncoder.encode(req.password()))
                    .role(inv.getRole()).familyId(inv.getFamilyId()).build());
            members.findByFamilyIdAndEmail(inv.getFamilyId(), req.email())
                    .ifPresentOrElse(
                            m -> { m.setUserId(user.getId()); m.setStatus(FamilyMember.Status.ACTIVE); members.save(m); },
                            () -> members.save(FamilyMember.builder()
                                    .familyId(inv.getFamilyId()).userId(user.getId())
                                    .name(req.name()).email(req.email())
                                    .relationship(inv.getRelationship()).role(inv.getRole())
                                    .status(FamilyMember.Status.ACTIVE).build()));
            inv.setStatus(Invitation.Status.ACCEPTED);
            invitations.save(inv);
        } else {
            user = users.save(User.builder()
                    .name(req.name()).email(req.email()).phone(req.phone())
                    .passwordHash(passwordEncoder.encode(req.password()))
                    .role(Role.OWNER).build());
            Family family = families.save(Family.builder()
                    .ownerId(user.getId()).name(req.name() + "'s Family").build());
            user.setFamilyId(family.getId());
            users.save(user);
            members.save(FamilyMember.builder()
                    .familyId(family.getId()).userId(user.getId())
                    .name(req.name()).email(req.email())
                    .relationship("Self").role(Role.OWNER)
                    .status(FamilyMember.Status.ACTIVE).build());
        }
        var actor = new AuthenticatedUser(user.getId(), user.getEmail(), user.getName(),
                user.getRole(), user.getFamilyId());
        audit.info(actor, "REGISTER", "session", user.getId(), user.getName(), "Account created");
        return new AuthResponseDto(UserDto.from(user), jwtUtil.createToken(user));
    }

    public AuthResponseDto login(LoginRequest req) {
        User user = users.findByEmail(req.email())
                .orElseThrow(() -> ApiException.unauthorized("Wrong email or password."));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw ApiException.unauthorized("Wrong email or password.");
        }
        return new AuthResponseDto(UserDto.from(user), jwtUtil.createToken(user));
    }

    /** Always returns sentTo — even for an unknown identifier, so the
     *  endpoint cannot be used to probe which emails exist. */
    public String requestOtp(OtpRequest req) {
        findByIdentifier(req.identifier()).ifPresent(u -> otpService.requestCode(req.identifier()));
        return req.identifier();
    }

    public AuthResponseDto verifyOtp(OtpVerifyRequest req) {
        User user = findByIdentifier(req.identifier())
                .orElseThrow(() -> ApiException.unauthorized("Wrong or expired OTP."));
        otpService.verify(req.identifier(), req.otp());
        return new AuthResponseDto(UserDto.from(user), jwtUtil.createToken(user));
    }

    public UserDto profile(AuthenticatedUser actor) {
        return UserDto.from(loadUser(actor));
    }

    public UserDto updateProfile(AuthenticatedUser actor, UpdateProfileRequest req) {
        User user = loadUser(actor);
        if (req.name() != null) user.setName(req.name());
        if (req.phone() != null) user.setPhone(req.phone());
        if (req.language() != null) user.setLanguage(req.language());
        return UserDto.from(users.save(user));
    }

    private User loadUser(AuthenticatedUser actor) {
        return users.findById(actor.userId())
                .orElseThrow(() -> ApiException.unauthorized("Not signed in."));
    }

    private java.util.Optional<User> findByIdentifier(String identifier) {
        return identifier.contains("@")
                ? users.findByEmail(identifier)
                : users.findByPhone(identifier);
    }
}
