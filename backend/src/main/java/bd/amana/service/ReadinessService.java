package bd.amana.service;

import bd.amana.domain.FamilyMember;
import bd.amana.domain.RecordCategory;
import bd.amana.domain.Role;
import bd.amana.dto.ApiDtos.ReadinessReasonDto;
import bd.amana.dto.ApiDtos.ReadinessResultDto;
import bd.amana.repository.EvidenceDocumentRepository;
import bd.amana.repository.FamilyMemberRepository;
import bd.amana.repository.PermissionRepository;
import bd.amana.repository.RecordRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

/** Readiness score — the same algorithm as frontend/src/lib/readiness.ts,
 *  so Demo mode and Live mode score identically.
 *  Weights: coverage 40% + evidence 30% + contacts 15% + access/freshness 15%.
 *  Seven small aggregate queries, no per-row query: this is the dashboard's
 *  most-called endpoint, and it must never fan out into N+1. */
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReadinessService {

    private static final int STALE_DAYS = 180;

    private final RecordRepository records;
    private final EvidenceDocumentRepository documents;
    private final FamilyMemberRepository members;
    private final PermissionRepository permissions;

    @Cacheable(value = "readiness", key = "#user.familyId")
    public ReadinessResultDto getReadiness(AuthenticatedUser user) {
        String familyId = user.familyId();
        List<ReadinessReasonDto> reasons = new ArrayList<>();

        long total = records.countByFamilyId(familyId);

        // 1. Record coverage — how many of the 7 categories have >= 1 record.
        var present = records.findCategoriesByFamilyId(familyId);
        int coverage = (int) Math.round(present.size() * 100.0 / RecordCategory.values().length);
        var missing = List.of(RecordCategory.values()).stream()
                .filter(c -> !present.contains(c)).toList();
        if (!missing.isEmpty()) {
            reasons.add(new ReadinessReasonDto("MISSING_CATEGORIES",
                    missing.size() + " record categor" + (missing.size() == 1 ? "y is" : "ies are")
                            + " missing: " + joinNames(missing) + ".",
                    missing.size() + "টি ক্যাটাগরির রেকর্ড নেই: " + joinNames(missing) + "।",
                    "records", "Add a record", "রেকর্ড যোগ করুন"));
        }

        // 2. Evidence coverage — share of records with at least one document.
        int withDocs = documents.findRecordIdsWithDocumentsByFamily(familyId).size();
        int evidence = total == 0 ? 0 : (int) Math.round(withDocs * 100.0 / total);
        for (var rec : records.findRecordsWithoutEvidence(familyId)) {
            reasons.add(new ReadinessReasonDto("NO_EVIDENCE",
                    "\u201C" + rec.getTitle() + "\u201D has no supporting evidence attached.",
                    "\u201C" + rec.getTitle() + "\u201D-এর কোনো সহায়ক প্রমাণ সংযুক্ত নেই।",
                    "vault", "Upload evidence", "প্রমাণ আপলোড করুন"));
        }

        // 3. Trusted contacts — at least one ACTIVE family member besides owner.
        long activeFamily = members.countByFamilyIdAndRoleAndStatus(
                familyId, Role.FAMILY, FamilyMember.Status.ACTIVE);
        int contacts = activeFamily > 0 ? 100 : 0;
        if (activeFamily == 0) {
            reasons.add(new ReadinessReasonDto("NO_FAMILY",
                    "No family member has joined yet. Invite someone you trust.",
                    "এখনো কোনো পরিবারের সদস্য যোগ দেননি। বিশ্বস্ত কাউকে আমন্ত্রণ জানান।",
                    "family", "Invite family", "পরিবারকে আমন্ত্রণ জানান"));
        }

        // 4. Access & freshness — records with a grant, and nothing stale.
        long withPermission = permissions.countRecordsWithGrant(familyId);
        Instant staleCutoff = Instant.now().minus(STALE_DAYS, ChronoUnit.DAYS);
        var stale = records.findByFamilyIdAndUpdatedAtBefore(familyId, staleCutoff);
        int accessFreshness = total == 0 ? 0 : (int) Math.round(
                ((withPermission * 1.0 / total) * 0.7
                        + ((total - stale.size()) * 1.0 / total) * 0.3) * 100);
        if (withPermission < total) {
            reasons.add(new ReadinessReasonDto("NO_PERMISSION",
                    (total - withPermission) + " record(s) have no family permission set. "
                            + "Decide who may see each one.",
                    (total - withPermission) + "টি রেকর্ডে পরিবারের অনুমতি দেওয়া হয়নি। "
                            + "কে কী দেখতে পারবে ঠিক করুন।",
                    "permissions", "Set permissions", "অনুমতি ঠিক করুন"));
        }
        for (var rec : stale) {
            reasons.add(new ReadinessReasonDto("STALE_RECORD",
                    "\u201C" + rec.getTitle() + "\u201D has not been reviewed in over 6 months.",
                    "\u201C" + rec.getTitle() + "\u201D ৬ মাসের বেশি সময় ধরে পর্যালোচনা করা হয়নি।",
                    "records", "Review record", "রেকর্ড পর্যালোচনা করুন"));
        }

        int score = (int) Math.round(
                coverage * 0.4 + evidence * 0.3 + contacts * 0.15 + accessFreshness * 0.15);
        return new ReadinessResultDto(score, coverage, evidence, contacts, accessFreshness, reasons);
    }

    private static String joinNames(List<RecordCategory> categories) {
        return String.join(", ", categories.stream().map(Enum::name).toList());
    }
}
