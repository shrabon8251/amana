package bd.amana.repository;

import bd.amana.domain.EvidenceDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface EvidenceDocumentRepository extends JpaRepository<EvidenceDocument, String> {
    List<EvidenceDocument> findByRecordId(String recordId);

    List<EvidenceDocument> findByRecordIdIn(Collection<String> recordIds);

    @Query("SELECT DISTINCT d.recordId FROM EvidenceDocument d WHERE d.recordId IN "
            + "(SELECT r.id FROM RecordEntity r WHERE r.familyId = :familyId)")
    List<String> findRecordIdsWithDocumentsByFamily(@Param("familyId") String familyId);

    @Query("SELECT d FROM EvidenceDocument d WHERE d.recordId IN "
            + "(SELECT r.id FROM RecordEntity r WHERE r.familyId = :familyId)")
    List<EvidenceDocument> findByFamilyId(@Param("familyId") String familyId);
}
