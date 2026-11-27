package qasite.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/** One listener: keeps a message for the asker each time their question gets an answer. */
public final class Inbox implements AnswerListener {
    private final Map<String, List<String>> messagesByUser = new HashMap<>();

    @Override
    public void answered(String askerId, String questionId, String answerId) {
        messagesByUser.computeIfAbsent(askerId, id -> new ArrayList<>()).add(answerId + " answers your " + questionId);
    }

    public List<String> messagesFor(String userId) {
        return List.copyOf(messagesByUser.getOrDefault(userId, List.of()));
    }
}
