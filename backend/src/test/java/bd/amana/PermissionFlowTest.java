package bd.amana;

import tools.jackson.databind.JsonNode;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** The permission matrix — the most important tests in this codebase.
 *  Owner reads everything; a member without a live grant gets 403 (and the
 *  denial is audited); revoked and expired grants stop working. */
class PermissionFlowTest extends AmanaTestBase {

    @Test
    void memberWithoutGrantGets403AndEmptyList() throws Exception {
        String owner = registerOwner();
        String recordId = createRecord(owner, "LAND", "Savar plot");
        String member = inviteAndRegisterMember(owner);

        mockMvc.perform(get("/api/records/" + recordId).header("Authorization", auth(member)))
                .andExpect(status().isForbidden());
        var result = mockMvc.perform(get("/api/records").header("Authorization", auth(member)))
                .andExpect(status().isOk()).andReturn();
        assertThat(objectMapper.readTree(result.getResponse().getContentAsString())).isEmpty();
    }

    @Test
    void grantViewMemberCanRead() throws Exception {
        String owner = registerOwner();
        String recordId = createRecord(owner, "LAND", "Savar plot");
        String member = inviteAndRegisterMember(owner);
        String memberId = memberIdOfNewest(owner);

        grant(owner, recordId, memberId, List.of("VIEW"), null);

        mockMvc.perform(get("/api/records/" + recordId).header("Authorization", auth(member)))
                .andExpect(status().isOk());
        var result = mockMvc.perform(get("/api/records").header("Authorization", auth(member)))
                .andExpect(status().isOk()).andReturn();
        assertThat(objectMapper.readTree(result.getResponse().getContentAsString())).hasSize(1);
    }

    @Test
    void revokedGrantGets403() throws Exception {
        String owner = registerOwner();
        String recordId = createRecord(owner, "INSURANCE", "Jiban Bima");
        String member = inviteAndRegisterMember(owner);
        String memberId = memberIdOfNewest(owner);
        String permId = grant(owner, recordId, memberId, List.of("VIEW"), null);

        mockMvc.perform(get("/api/records/" + recordId).header("Authorization", auth(member)))
                .andExpect(status().isOk());
        mockMvc.perform(post("/api/permissions/" + permId + "/revoke")
                        .header("Authorization", auth(owner)))
                .andExpect(status().isOk());
        mockMvc.perform(get("/api/records/" + recordId).header("Authorization", auth(member)))
                .andExpect(status().isForbidden());
    }

    @Test
    void expiredGrantGets403() throws Exception {
        String owner = registerOwner();
        String recordId = createRecord(owner, "LAND", "Old plot");
        String member = inviteAndRegisterMember(owner);
        String memberId = memberIdOfNewest(owner);
        grant(owner, recordId, memberId, List.of("VIEW"), LocalDate.now().minusDays(1).toString());

        mockMvc.perform(get("/api/records/" + recordId).header("Authorization", auth(member)))
                .andExpect(status().isForbidden());
    }

    @Test
    void downloadNeedsDownloadGrant() throws Exception {
        String owner = registerOwner();
        String recordId = createRecord(owner, "LAND", "Savar plot");
        var upload = mockMvc.perform(multipart("/api/records/" + recordId + "/documents")
                        .file(new MockMultipartFile("file", "khatian.pdf",
                                "application/pdf", "fake-pdf-bytes".getBytes()))
                        .param("filename", "khatian.pdf")
                        .param("mimeType", "application/pdf")
                        .param("sizeBytes", "14")
                        .header("Authorization", auth(owner)))
                .andExpect(status().isCreated()).andReturn();
        String docId = objectMapper.readTree(upload.getResponse().getContentAsString())
                .get("id").asText();

        String member = inviteAndRegisterMember(owner);
        String memberId = memberIdOfNewest(owner);
        grant(owner, recordId, memberId, List.of("VIEW"), null);

        mockMvc.perform(get("/api/documents/" + docId + "/download")
                        .header("Authorization", auth(member)))
                .andExpect(status().isForbidden());

        grant(owner, recordId, memberId, List.of("VIEW", "DOWNLOAD"), null);
        mockMvc.perform(get("/api/documents/" + docId + "/download")
                        .header("Authorization", auth(member)))
                .andExpect(status().isOk());
    }

    @Test
    void denialIsAudited() throws Exception {
        String owner = registerOwner();
        String recordId = createRecord(owner, "LAND", "Savar plot");
        String member = inviteAndRegisterMember(owner);
        mockMvc.perform(get("/api/records/" + recordId).header("Authorization", auth(member)))
                .andExpect(status().isForbidden());

        var result = mockMvc.perform(get("/api/audit?limit=50")
                        .header("Authorization", auth(owner)))
                .andExpect(status().isOk()).andReturn();
        JsonNode entries = objectMapper.readTree(result.getResponse().getContentAsString());
        boolean found = false;
        for (JsonNode e : entries) {
            if ("DENIED".equals(e.get("outcome").asText())
                    && recordId.equals(e.get("resourceId").asText())) {
                found = true;
            }
        }
        assertThat(found).isTrue();
    }

    @Test
    void crossFamilyRecordIs404Not403() throws Exception {
        String owner1 = registerOwner();
        String member = inviteAndRegisterMember(owner1);
        String owner2 = registerOwner();
        String otherRecord = createRecord(owner2, "LAND", "Other family plot");

        // The member must not learn the record exists: 404, not 403.
        mockMvc.perform(get("/api/records/" + otherRecord).header("Authorization", auth(member)))
                .andExpect(status().isNotFound());
    }

    @Test
    void memberCannotDeleteRecord() throws Exception {
        String owner = registerOwner();
        String recordId = createRecord(owner, "LAND", "Savar plot");
        String member = inviteAndRegisterMember(owner);
        mockMvc.perform(delete("/api/records/" + recordId).header("Authorization", auth(member)))
                .andExpect(status().isForbidden());
    }
}
