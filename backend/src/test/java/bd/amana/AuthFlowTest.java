package bd.amana;

import bd.amana.service.OtpService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthFlowTest extends AmanaTestBase {

    @Autowired
    private OtpService otpService;

    @Test
    void registerCreatesOwnerAndToken() throws Exception {
        String email = uniqueEmail("owner");
        mockMvc.perform(post("/api/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Arif", "email", email, "password", "Password123"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("OWNER"))
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    void duplicateEmailIs400() throws Exception {
        String email = uniqueEmail("owner");
        register(email, "Owner", "Password123");
        mockMvc.perform(post("/api/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "name", "Owner", "email", email, "password", "Password123"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void loginWrongPasswordIs401() throws Exception {
        String email = uniqueEmail("owner");
        register(email, "Owner", "Password123");
        mockMvc.perform(post("/api/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email, "password", "WrongPass1"))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void loginOkAndProfileWorks() throws Exception {
        String email = uniqueEmail("owner");
        register(email, "Owner", "Password123");
        var login = mockMvc.perform(post("/api/auth/login")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email, "password", "Password123"))))
                .andExpect(status().isOk()).andReturn();
        String token = objectMapper.readTree(login.getResponse().getContentAsString())
                .get("token").asText();
        assertThat(token).isNotBlank();

        mockMvc.perform(get("/api/auth/me").header("Authorization", auth(token)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));

        mockMvc.perform(put("/api/auth/me")
                        .header("Authorization", auth(token))
                        .contentType(APPLICATION_JSON)
                        .content("{\"name\":\"Arif Rahman\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Arif Rahman"));
    }

    @Test
    void meWithoutTokenIs401() throws Exception {
        mockMvc.perform(get("/api/auth/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void otpFlow() throws Exception {
        String email = uniqueEmail("owner");
        register(email, "Owner", "Password123");

        mockMvc.perform(post("/api/auth/otp/request")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("identifier", email))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sentTo").value(email));

        // Wrong code -> 401.
        mockMvc.perform(post("/api/auth/otp/verify")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                Map.of("identifier", email, "otp", "000000"))))
                .andExpect(status().isUnauthorized());

        // The demo OTP 1234 must never work: codes are always 6 digits.
        mockMvc.perform(post("/api/auth/otp/verify")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                Map.of("identifier", email, "otp", "1234"))))
                .andExpect(status().isUnauthorized());

        // The real code (read back from the service in tests) works.
        String code = otpService.peekCodeForTest(email);
        assertThat(code).hasSize(6);
        mockMvc.perform(post("/api/auth/otp/verify")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                Map.of("identifier", email, "otp", code))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }
}
