package qasite.model;

import java.time.Instant;
import java.util.Objects;

/** An answer to one question. */
public final class Answer extends Post {
    private final Question question;

    public Answer(String id, String authorId, Question question, String body, Instant answeredAt) {
        super(id, authorId, body, answeredAt);
        this.question = Objects.requireNonNull(question, "question");
    }

    public Question question() {
        return question;
    }
}
