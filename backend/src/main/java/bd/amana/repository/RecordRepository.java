package bd.amana.repository;

import bd.amana.domain.RecordCategory;
import bd.amana.domain.RecordEntity;
import bd.amana.domain.RecordStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

/** One query method serves owner + member lists: owners pass ids=null (all
 *  family records), members pass their live VIEW record ids. No per-row query. */
public interface RecordRepository extends JpaRepository<RecordEntity, String> {

    @Query("SELECT r FROM RecordEntity r WHERE r.familyId = :familyId "
            + "AND (:ids IS NULL OR r.id IN :ids) "
            + "AND (:category IS NULL OR r.category = :category) "
            + "AND (:status IS NULL OR r.status = :status)")
    Page<RecordEntity> findVisible(@Param("familyId") String familyId,
                                   @Param("ids") Collection<String> ids,
                                   @Param("category") RecordCategory category,
                                   @Param("status") RecordStatus status,
                                   Pageable pageable);

    Optional<RecordEntity> findByIdAndFamilyId(String id, String familyId);

    long countByFamilyId(String familyId);

    @Query("SELECT DISTINCT r.category FROM RecordEntity r WHERE r.familyId = :familyId")
    List<RecordCategory> findCategoriesByFamilyId(@Param("familyId") String familyId);

    @Query("SELECT r FROM RecordEntity r WHERE r.familyId = :familyId "
            + "AND NOT EXISTS (SELECT 1 FROM EvidenceDocument d WHERE d.recordId = r.id)")
    List<RecordEntity> findRecordsWithoutEvidence(@Param("familyId") String familyId);

    List<RecordEntity> findByFamilyIdAndUpdatedAtBefore(String familyId, Instant cutoff);

    List<RecordEntity> findByFamilyId(String familyId);
}
