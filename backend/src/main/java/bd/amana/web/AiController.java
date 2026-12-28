package bd.amana.web;

import bd.amana.dto.ApiDtos.AiAnswerDto;
import bd.amana.dto.ApiDtos.AiConversationDto;
import bd.amana.dto.RequestDtos.AskAiRequest;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.AiService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    @PostMapping("/chat")
    AiAnswerDto chat(@AuthenticationPrincipal AuthenticatedUser user,
                     @Valid @RequestBody AskAiRequest req) {
        return aiService.askAi(user, req.question(), req.conversationId());
    }

    @GetMapping("/conversations")
    List<AiConversationDto> list(@AuthenticationPrincipal AuthenticatedUser user) {
        return aiService.listConversations(user);
    }

    @GetMapping("/conversations/{id}")
    AiConversationDto get(@AuthenticationPrincipal AuthenticatedUser user,
                          @PathVariable String id) {
        return aiService.getConversation(user, id);
    }
}
