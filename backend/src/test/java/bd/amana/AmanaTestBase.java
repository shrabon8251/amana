package bd.amana;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.junit.jupiter.SpringExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Shared MockMvc helpers. Every test registers with a fresh random email,
 *  so tests never collide on the shared in-memory database. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@ExtendWith(SpringExtension.class)
public abstract class AmanaTestBase {

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    protected String uniqueEmail(String prefix) {
        return prefix + "-" + UUID.randomUUID() + "@example.com";
    }

    protected String register(String email, String name, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(
                                Map.of("name", name, "email", email, "password", password))))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString())
                .get("token").asText();
    }

    protected String registerOwner() throws Exception {
        return register(uniqueEmail("owner"), "Owner", "Password123");
    }

    protected String inviteAndRegisterMember(String ownerToken) throws Exception {
        String email = uniqueEmail("member");
        mockMvc.perform(post("/api/family/invitations")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email, "name", "Member",
                                "relationship", "Brother", "role", "FAMILY"))))
                .andExpect(status().isCreated());
        return register(email, "Member", "Password123");
    }

    protected String memberId(String ownerToken, String email) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/family")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk()).andReturn();
        for (JsonNode m : objectMapper.readTree(result.getResponse().getContentAsString())) {
            if (m.get("email").asText().equals(email)) return m.get("id").asText();
        }
        throw new IllegalStateException("member not found: " + email);
    }

    protected String memberIdOfNewest(String ownerToken) throws Exception {
        MvcResult result = mockMvc.perform(get("/api/family")
                        .header("Authorization", "Bearer " + ownerToken))
                .andExpect(status().isOk()).andReturn();
        JsonNode arr = objectMapper.readTree(result.getResponse().getContentAsString());
        String newest = null;
        for (JsonNode m : arr) {
            if (!"OWNER".equals(m.get("role").asText())) newest = m.get("id").asText();
        }
        return newest;
    }

    protected String createRecord(String ownerToken, String category, String title) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/records")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "category", category, "title", title,
                                "description", "Test record."))))
                .andExpect(status().isCreated()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
    }

    protected String grant(String ownerToken, String recordId, String memberId,
                           List<String> actions, String expiresAt) throws Exception {
        var body = new java.util.HashMap<String, Object>();
        body.put("recordId", recordId);
        body.put("memberId", memberId);
        body.put("actions", actions);
        if (expiresAt != null) body.put("expiresAt", expiresAt);
        MvcResult result = mockMvc.perform(post("/api/permissions")
                        .header("Authorization", "Bearer " + ownerToken)
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(body)))
                .andExpect(status().isCreated()).andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asText();
    }

    protected String auth(String token) {
        return "Bearer " + token;
    }
}
