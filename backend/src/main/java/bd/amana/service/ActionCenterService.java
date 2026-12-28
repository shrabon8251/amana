package bd.amana.service;

import bd.amana.ApiException;
import bd.amana.domain.ActionTask;
import bd.amana.dto.ApiDtos.ActionTaskDto;
import bd.amana.dto.ApiDtos.ChecklistDto;
import bd.amana.dto.ApiDtos.ScenarioDto;
import bd.amana.dto.RequestDtos.UpdateTaskRequest;
import bd.amana.repository.ActionTaskRepository;
import bd.amana.repository.FamilyMemberRepository;
import bd.amana.security.AuthenticatedUser;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Action Center: three fixed scenarios, tasks seeded per family on first
 *  use. Task wording is generic — unlike the demo seed, it never names a
 *  specific person (assignees are picked from the real family). */
@Service
@RequiredArgsConstructor
@Transactional
public class ActionCenterService {

    private static final List<ScenarioDto> SCENARIOS = List.of(
            new ScenarioDto("UNAVAILABLE",
                    "Owner temporarily unavailable", "মালিক সাময়িক অনুপস্থিত",
                    "The owner is travelling or unreachable. The family needs to find records and keep things running.",
                    "মালিক ভ্রমণে বা যোগাযোগের বাইরে। পরিবারকে রেকর্ড খুঁজে কাজ চালিয়ে নিতে হবে।"),
            new ScenarioDto("HOSPITAL",
                    "Hospitalisation", "হাসপাতালে ভর্তি",
                    "The owner is in hospital. Insurance, identity and contact information matter first.",
                    "মালিক হাসপাতালে। প্রথমে বীমা, পরিচয়পত্র ও যোগাযোগের তথ্য দরকার।"),
            new ScenarioDto("DEATH",
                    "Death of the owner", "মালিকের মৃত্যু",
                    "The hardest scenario. Work through it slowly, in order, with the people the owner trusted.",
                    "সবচেয়ে কঠিন পরিস্থিতি। ধীরে ধীরে, ক্রমানুসারে, মালিকের বিশ্বস্ত মানুষদের সঙ্গে এগোন।"));

    private record Seed(String titleEn, String titleBn, String detailEn, String detailBn) {
    }

    private static final java.util.Map<ActionTask.Scenario, List<Seed>> SEEDS = java.util.Map.of(
            ActionTask.Scenario.UNAVAILABLE, List.of(
                    new Seed("Call the emergency contact", "জরুরি যোগাযোগের নম্বরে কল করুন",
                            "Let the emergency contact know the owner is unreachable.",
                            "জরুরি যোগাযোগকে জানান মালিকের সঙ্গে যোগাযোগ হচ্ছে না।"),
                    new Seed("Find the Savar plot khatian", "সাভার প্লটের খতিয়ান খুঁজুন",
                            "Open the land record on the Evidence Map and check the attached khatian.",
                            "এভিডেন্স ম্যাপে জমির রেকর্ড খুলে খতিয়ান দেখুন।"),
                    new Seed("Check the DPS instalment date", "ডিপিএস কিস্তির তারিখ দেখুন",
                            "Confirm the next DPS debit date so no instalment is missed.",
                            "পরের ডিপিএস কিস্তির তারিখ নিশ্চিত করুন।")),
            ActionTask.Scenario.HOSPITAL, List.of(
                    new Seed("Take the NID copy to the hospital", "এনআইডির কপি হাসপাতালে নিন",
                            "Admission usually needs an identity document.",
                            "ভর্তির সময় পরিচয়পত্র লাগে।"),
                    new Seed("Call Jiban Bima for the claim process", "ক্লেইমের জন্য জীবন বীমায় কল করুন",
                            "Ask which documents the hospital needs for the claim.",
                            "ক্লেইমের জন্য হাসপাতালের কোন কাগজ লাগবে জিজ্ঞেস করুন।"),
                    new Seed("Inform the emergency contact", "জরুরি যোগাযোগকে জানান",
                            "The emergency contact should know which hospital and ward.",
                            "জরুরি যোগাযোগকে হাসপাতাল ও ওয়ার্ড জানান।")),
            ActionTask.Scenario.DEATH, List.of(
                    new Seed("Collect the death certificate", "মৃত্যু সনদ সংগ্রহ করুন",
                            "Needed for insurance claims and land office work.",
                            "বীমা ক্লেইম ও ভূমি অফিসের কাজে লাগবে।"),
                    new Seed("Open the Jiban Bima policy record", "জীবন বীমা পলিসির রেকর্ড খুলুন",
                            "The nominee is named on the policy record.",
                            "নমিনির নাম পলিসির রেকর্ডে আছে।"),
                    new Seed("Complete the mutation for the Savar plot", "সাভার প্লটের মিউটেশন শেষ করুন",
                            "Mutation is still pending — the khatian is attached to the record.",
                            "মিউটেশন এখনো বাকি — খতিয়ান রেকর্ডে সংযুক্ত আছে।"),
                    new Seed("Read the private family instructions", "পারিবারিক নির্দেশনা পড়ুন",
                            "Only the owner can open this record. Request access if needed.",
                            "শুধু মালিক এই রেকর্ড খুলতে পারেন। দরকার হলে অনুমতি চান।")));

    private final ActionTaskRepository tasks;
    private final FamilyMemberRepository members;
    private final AuditService audit;

    public List<ScenarioDto> listScenarios() {
        return SCENARIOS;
    }

    @Transactional(readOnly = true)
    public ChecklistDto getChecklist(AuthenticatedUser user, String scenarioId) {
        var scenario = parse(scenarioId);
        ensureSeeded(user.familyId(), scenario);
        return build(user.familyId(), scenario);
    }

    public ChecklistDto updateTask(AuthenticatedUser user, String scenarioId, String taskId,
                                   UpdateTaskRequest patch) {
        var scenario = parse(scenarioId);
        var task = tasks.findByIdAndFamilyId(taskId, user.familyId())
                .orElseThrow(() -> ApiException.notFound("Task"));
        if (task.getScenarioId() != scenario) throw ApiException.notFound("Task");
        if (patch.status() != null) task.setStatus(patch.status());
        if (patch.assigneeId() != null) {
            var member = members.findByIdAndFamilyId(patch.assigneeId(), user.familyId())
                    .orElseThrow(() -> ApiException.notFound("Member"));
            task.setAssigneeId(member.getId());
            task.setAssigneeName(member.getName());
        }
        if (patch.notes() != null) task.setNotes(patch.notes());
        tasks.save(task);
        audit.allowed(user, "COMPLETE_TASK", "task", taskId, task.getTitleEn(),
                patch.status() == null ? null : patch.status().name());
        return build(user.familyId(), scenario);
    }

    private void ensureSeeded(String familyId, ActionTask.Scenario scenario) {
        if (tasks.existsByFamilyIdAndScenarioId(familyId, scenario)) return;
        var seeds = SEEDS.get(scenario);
        for (int i = 0; i < seeds.size(); i++) {
            var s = seeds.get(i);
            tasks.save(ActionTask.builder()
                    .familyId(familyId).scenarioId(scenario)
                    .titleEn(s.titleEn()).titleBn(s.titleBn())
                    .detailEn(s.detailEn()).detailBn(s.detailBn())
                    .sortOrder(i).build());
        }
    }

    private ChecklistDto build(String familyId, ActionTask.Scenario scenario) {
        var list = tasks.findByFamilyIdAndScenarioIdOrderBySortOrderAsc(familyId, scenario);
        long done = list.stream().filter(t -> t.getStatus() == ActionTask.Status.DONE).count();
        int progress = list.isEmpty() ? 0 : (int) Math.round(done * 100.0 / list.size());
        var dto = SCENARIOS.stream().filter(s -> s.id().equals(scenario.name())).findFirst().orElseThrow();
        return new ChecklistDto(dto, list.stream().map(ActionTaskDto::from).toList(), progress);
    }

    private static ActionTask.Scenario parse(String scenarioId) {
        try {
            return ActionTask.Scenario.valueOf(scenarioId);
        } catch (IllegalArgumentException e) {
            throw ApiException.notFound("Scenario");
        }
    }
}
