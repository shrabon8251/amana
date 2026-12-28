package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.AiConversation;
import bd.amana.domain.AiMessage;
import bd.amana.domain.RecordEntity;
import bd.amana.dto.ApiDtos.AiAnswerDto;
import bd.amana.dto.ApiDtos.AiConversationDto;
import bd.amana.dto.ApiDtos.AiSourceDto;
import bd.amana.repository.AiConversationRepository;
import bd.amana.repository.EvidenceDocumentRepository;
import bd.amana.repository.RecordRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.regex.Pattern;

/** Permission-aware AI assistant — keyword retrieval only, no external LLM.
 *  The retrieval set is ALWAYS the records the caller may VIEW; the
 *  assistant never receives (or reveals) a record the caller cannot read.
 *  When nothing permitted matches, it says so honestly (notFound: true).
 *  It never invents an answer and never gives legal/financial decisions. */
@Service
@RequiredArgsConstructor
@Transactional
public class AiService {

    private static final Pattern BANGLA = Pattern.compile("[\\u0980-\\u09FF]");

    private final AiConversationRepository conversations;
    private final RecordRepository records;
    private final EvidenceDocumentRepository documents;
    private final PermissionChecker checker;
    private final AuditService audit;

    public AiAnswerDto askAi(AuthenticatedUser user, String question, String conversationId) {
        boolean bn = BANGLA.matcher(question).find();
        List<RecordEntity> visible = visibleRecords(user);
        var visibleIds = visible.stream().map(RecordEntity::getId).toList();
        java.util.Map<String, List<String>> docNames = visible.isEmpty() ? java.util.Map.of()
                : documents.findByRecordIdIn(visibleIds).stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        d -> d.getRecordId(),
                        java.util.stream.Collectors.mapping(d -> d.getFilename(), java.util.stream.Collectors.toList())));

        var tokens = tokenize(question);
        record Scored(RecordEntity rec, int hits) {
        }
        List<Scored> scored = visible.stream()
                .map(rec -> {
                    String hay = (rec.getTitle() + " " + rec.getDescription() + " "
                            + rec.getCategory() + " " + nullSafe(rec.getReference()) + " "
                            + String.join(" ", docNames.getOrDefault(rec.getId(), List.of())))
                            .toLowerCase();
                    int hits = (int) tokens.stream().filter(hay::contains).count();
                    return new Scored(rec, hits);
                })
                .filter(s -> s.hits() > 0)
                .sorted(Comparator.comparingInt(Scored::hits).reversed())
                .limit(3)
                .toList();

        AiConversation convo = null;
        if (conversationId != null) {
            convo = conversations.findWithMessagesByIdAndUserId(conversationId, user.userId()).orElse(null);
        }
        if (convo == null) {
            convo = conversations.save(AiConversation.builder()
                    .userId(user.userId()).familyId(user.familyId())
                    .title(question.length() > 40 ? question.substring(0, 40) : question)
                    .build());
        }
        convo.getMessages().add(AiMessage.builder()
                .conversation(convo).role("user").text(question).build());

        String answer;
        List<AiSourceDto> sources = new ArrayList<>();
        boolean notFound = false;
        if (scored.isEmpty()) {
            notFound = true;
            answer = bn
                    ? "আমি আপনার অনুমোদিত রেকর্ডে এই বিষয়ে কিছু খুঁজে পাইনি। অন্য কিছু জিজ্ঞেস করুন, অথবা মালিককে রেকর্ডটি শেয়ার করতে বলুন।"
                    : "I could not find anything about this in the records you are allowed to see. "
                    + "Try asking something else, or ask the owner to share the record with you.";
        } else {
            var lines = new ArrayList<String>();
            for (var s : scored) {
                sources.add(new AiSourceDto(s.rec().getId(), s.rec().getTitle()));
                var files = docNames.getOrDefault(s.rec().getId(), List.of());
                String docPart = files.isEmpty() ? " No evidence is attached yet."
                        : " Evidence: " + String.join(", ", files) + ".";
                lines.add("• " + s.rec().getTitle() + " — " + s.rec().getDescription() + docPart);
            }
            answer = (bn ? "আপনার অনুমোদিত রেকর্ড থেকে পেয়েছি:\n"
                    : "Here is what I found in the records you are allowed to see:\n")
                    + String.join("\n", lines);
        }
        var assistant = AiMessage.builder()
                .conversation(convo).role("assistant").text(answer).build();
        assistant.setSources(sources.stream()
                .map(s -> AiMessage.Source.builder()
                        .recordId(s.recordId()).recordTitle(s.recordTitle()).build())
                .toList());
        convo.getMessages().add(assistant);
        conversations.save(convo);
        audit.info(user, "ASK_AI", "ai", null, question.length() > 60 ? question.substring(0, 60) : question,
                notFound ? "Not found" : "Sources: " + sources.size());
        return new AiAnswerDto(convo.getId(), answer, sources, notFound);
    }

    @Transactional(readOnly = true)
    public List<AiConversationDto> listConversations(AuthenticatedUser user) {
        return conversations.findByUserIdOrderByUpdatedAtDesc(user.userId())
                .stream().map(AiConversationDto::from).toList();
    }

    @Transactional(readOnly = true)
    public AiConversationDto getConversation(AuthenticatedUser user, String id) {
        return conversations.findWithMessagesByIdAndUserId(id, user.userId())
                .map(AiConversationDto::from)
                .orElseThrow(() -> ApiException.notFound("Conversation"));
    }

    private List<RecordEntity> visibleRecords(AuthenticatedUser user) {
        List<RecordEntity> all = records.findByFamilyId(user.familyId());
        if (user.isOwner()) return all;
        var ids = checker.visibleRecordIds(user);
        if (ids.isEmpty()) return List.of();
        return all.stream().filter(r -> ids.contains(r.getId())).toList();
    }

    private static List<String> tokenize(String question) {
        return List.of(question.toLowerCase().replaceAll("[?.,!।]", " ").split("\\s+")).stream()
                .filter(t -> t.length() > 2).toList();
    }

    private static String nullSafe(String s) {
        return s == null ? "" : s;
    }
}
