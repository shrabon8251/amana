package bd.amana;

import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class RecordCrudTest extends AmanaTestBase {

    @Test
    void createListUpdateDelete() throws Exception {
        String owner = registerOwner();
        String id = createRecord(owner, "FINANCIAL", "DPS account");

        mockMvc.perform(get("/api/records/" + id).header("Authorization", auth(owner)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.privateByChoice").value(false))
                .andExpect(jsonPath("$.status").value("NEEDS_EVIDENCE"));

        var list = mockMvc.perform(get("/api/records").header("Authorization", auth(owner)))
                .andExpect(status().isOk()).andReturn();
        assertThat(objectMapper.readTree(list.getResponse().getContentAsString())).hasSize(1);

        mockMvc.perform(put("/api/records/" + id)
                        .header("Authorization", auth(owner))
                        .contentType(APPLICATION_JSON)
                        .content("{\"title\":\"DPS account — updated\",\"status\":\"COMPLETE\",\"privateByChoice\":true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("DPS account — updated"))
                .andExpect(jsonPath("$.status").value("COMPLETE"));

        mockMvc.perform(get("/api/records/" + id).header("Authorization", auth(owner)))
                .andExpect(jsonPath("$.privateByChoice").value(true));

        mockMvc.perform(delete("/api/records/" + id).header("Authorization", auth(owner)))
                .andExpect(status().isNoContent());
        mockMvc.perform(get("/api/records/" + id).header("Authorization", auth(owner)))
                .andExpect(status().isNotFound());
    }

    @Test
    void blankTitleIs400() throws Exception {
        String owner = registerOwner();
        mockMvc.perform(post("/api/records")
                        .header("Authorization", auth(owner))
                        .contentType(APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "category", "LAND", "title", " ", "description", "x"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void unauthenticatedListIs401() throws Exception {
        mockMvc.perform(get("/api/records")).andExpect(status().isUnauthorized());
    }

    @Test
    void errorShapeIsMessageOnly() throws Exception {
        var result = mockMvc.perform(get("/api/records/nope")
                        .header("Authorization", auth(registerOwner())))
                .andExpect(status().isNotFound()).andReturn();
        var json = objectMapper.readTree(result.getResponse().getContentAsString());
        assertThat(json.has("message")).isTrue();
        assertThat(json.size()).isEqualTo(1);
    }
}
