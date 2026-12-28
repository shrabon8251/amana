package bd.amana.web;

import bd.amana.dto.ApiDtos.AuthResponseDto;
import bd.amana.dto.ApiDtos.UserDto;
import bd.amana.dto.RequestDtos.LoginRequest;
import bd.amana.dto.RequestDtos.OtpRequest;
import bd.amana.dto.RequestDtos.OtpVerifyRequest;
import bd.amana.dto.RequestDtos.RegisterRequest;
import bd.amana.dto.RequestDtos.UpdateProfileRequest;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    ResponseEntity<AuthResponseDto> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(req));
    }

    @PostMapping("/login")
    AuthResponseDto login(@Valid @RequestBody LoginRequest req) {
        return authService.login(req);
    }

    @PostMapping("/otp/request")
    Map<String, String> requestOtp(@Valid @RequestBody OtpRequest req) {
        return Map.of("sentTo", authService.requestOtp(req));
    }

    @PostMapping("/otp/verify")
    AuthResponseDto verifyOtp(@Valid @RequestBody OtpVerifyRequest req) {
        return authService.verifyOtp(req);
    }

    @GetMapping("/me")
    UserDto me(@AuthenticationPrincipal AuthenticatedUser user) {
        return authService.profile(user);
    }

    @PutMapping("/me")
    UserDto updateMe(@AuthenticationPrincipal AuthenticatedUser user,
                     @Valid @RequestBody UpdateProfileRequest req) {
        return authService.updateProfile(user, req);
    }

    /** Stateless JWT: nothing to revoke server-side. The frontend clears
     *  its stored token. */
    @PostMapping("/logout")
    ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().build();
    }
}
