package qasite.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Set;

/** A question with its title, its tags and the answers it has collected, oldest first. */
public final class Question extends Post {
    private final String title;
    private final Set<String> tags;
    private final List<Answer> answers = new ArrayList<>();

    public Question(String id, String authorId, String title, String body, Set<String> tags, Instant askedAt) {
        super(id, authorId, body, askedAt);
        if (title == null || title.isBlank()) {
            throw new IllegalArgumentException("A question needs a title");
        }
        this.title = title;
        this.tags = Set.copyOf(Objects.requireNonNull(tags, "tags"));
    }

    public String title() {
        return title;
    }

    public Set<String> tags() {
        return tags;
    }

    /** Adds an answer that was written for this question. */
    public void add(Answer answer) {
        if (answer.question() != this) {
            throw new IllegalArgumentException(answer.id() + " answers another question");
        }
        answers.add(answer);
    }

    public List<Answer> answers() {
        return List.copyOf(answers);
    }

    public QuestionSummary summary() {
        return new QuestionSummary(id(), title, authorId(), tags, score(), answers.size(), postedAt());
    }
}
