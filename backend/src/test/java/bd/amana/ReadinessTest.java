package bd.amana;

import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ReadinessTest extends AmanaTestBase {

    @Test
    void freshOwnerScoresZeroWithReasons() throws Exception {
        String owner = registerOwner();
        mockMvc.perform(get("/api/readiness").header("Authorization", auth(owner)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(0))
                .andExpect(jsonPath("$.coverage").value(0))
                .andExpect(jsonPath("$.contacts").value(0))
                .andExpect(jsonPath("$.reasons[0].code").value("MISSING_CATEGORIES"));
    }

    @Test
    void scoreRisesAsFamilyCompletesSteps() throws Exception {
        String owner = registerOwner();
        String recordId = createRecord(owner, "LAND", "Savar plot");

        mockMvc.perform(multipart("/api/records/" + recordId + "/documents")
                        .file(new MockMultipartFile("file", "khatian.pdf",
                                "application/pdf", "fake-pdf-bytes".getBytes()))
                        .param("filename", "khatian.pdf")
                        .param("mimeType", "application/pdf")
                        .param("sizeBytes", "14")
                        .header("Authorization", auth(owner)))
                .andExpect(status().isCreated());

        inviteAndRegisterMember(owner);
        grant(owner, recordId, memberIdOfNewest(owner), List.of("VIEW"), null);

        var result = mockMvc.perform(get("/api/readiness").header("Authorization", auth(owner)))
                .andExpect(status().isOk()).andReturn();
        var json = objectMapper.readTree(result.getResponse().getContentAsString());
        // coverage 1/7 = 14, evidence 100, contacts 100, access/freshness 100
        // score = round(14*0.4 + 100*0.3 + 100*0.15 + 100*0.15) = 66
        assertThat(json.get("score").asInt()).isEqualTo(66);
        assertThat(json.get("coverage").asInt()).isEqualTo(14);
        assertThat(json.get("evidence").asInt()).isEqualTo(100);
        assertThat(json.get("contacts").asInt()).isEqualTo(100);
        assertThat(json.get("accessFreshness").asInt()).isEqualTo(100);
        // Only the missing-categories reason remains.
        assertThat(json.get("reasons").size()).isEqualTo(1);
        assertThat(json.get("reasons").get(0).get("code").asText()).isEqualTo("MISSING_CATEGORIES");
    }
}
