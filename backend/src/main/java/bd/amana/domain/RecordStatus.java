package bd.amana.domain;

/** Record completeness. Never "legally verified" — that lives on documents only. */
public enum RecordStatus {
    COMPLETE, NEEDS_EVIDENCE, REVIEW_NEEDED, OUTDATED, MISSING
}
