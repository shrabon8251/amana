package bd.amana.web;

import bd.amana.ApiException;
import bd.amana.dto.ApiDtos.AiAnswerDto;
import bd.amana.dto.ApiDtos.AiConversationDto;
import bd.amana.dto.RequestDtos.AskAiRequest;
import bd.amana.dto.RequestDtos.AskDemoAiRequest;
import bd.amana.security.AuthenticatedUser;
import bd.amana.service.AiService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private final AiService aiService;

    private static final Set<String> LOOPBACK_ADDRESSES = Set.of("127.0.0.1", "::1", "0:0:0:0:0:0:0:1");
    private static final Set<String> LOCAL_HOSTS = Set.of("localhost", "127.0.0.1");
    private static final Pattern LOCAL_ORIGIN = Pattern.compile("http://(?:localhost|127\\.0\\.0\\.1)(?::[0-9]{1,5})?");

    @Value("${amana.seed-demo:false}")
    private boolean localDemoEnabled;

    @PostMapping("/demo-chat")
    AiService.DemoAiAnswer demoChat(@Valid @RequestBody AskDemoAiRequest req, HttpServletRequest request) {
        // Require both a direct local connection and a local browser origin. CORS alone
        // would not protect this route from a non-browser client on the network.
        String origin = request.getHeader("Origin");
        if (!localDemoEnabled
                || !LOOPBACK_ADDRESSES.contains(request.getRemoteAddr())
                || !LOCAL_HOSTS.contains(request.getServerName())
                || origin == null || !LOCAL_ORIGIN.matcher(origin).matches()) {
            throw ApiException.notFound("Demo AI");
        }
        return aiService.askDemoAi(req.question(), req.records());
    }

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
