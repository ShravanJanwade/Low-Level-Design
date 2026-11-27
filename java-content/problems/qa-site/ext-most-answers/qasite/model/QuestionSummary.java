package qasite.model;

import java.time.Instant;
import java.util.Collections;
import java.util.Objects;
import java.util.Set;
import java.util.TreeSet;

/** What a list of questions shows about one of them, as it stood when the summary was made. */
public record QuestionSummary(
        String id, String title, String authorId, Set<String> tags, int score, int answerCount, Instant askedAt) {
    public QuestionSummary {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(title, "title");
        Objects.requireNonNull(authorId, "authorId");
        Objects.requireNonNull(askedAt, "askedAt");
        tags = Collections.unmodifiableSortedSet(new TreeSet<>(Objects.requireNonNull(tags, "tags")));
    }
}
