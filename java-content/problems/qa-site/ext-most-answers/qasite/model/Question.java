package qasite.model;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/** A question with its title, its tags, the answers it has collected (oldest first) and the one it accepted. */
public final class Question extends Post {
    private final String title;
    private final Set<String> tags;
    private final List<Answer> answers = new ArrayList<>();
    private Answer accepted; // null until the asker accepts an answer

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

    public int answerCount() {
        return answers.size();
    }

    /** Marks one of this question's answers as accepted, replacing any earlier choice. */
    public void accept(Answer answer) {
        if (!answers.contains(answer)) {
            throw new IllegalArgumentException(answer.id() + " is not an answer to " + id());
        }
        accepted = answer;
    }

    public Optional<Answer> acceptedAnswer() {
        return Optional.ofNullable(accepted);
    }

    /** The answers best first: the accepted one, then by score, and the oldest first among ties. */
    public List<Answer> answersByVotes() {
        List<Answer> ranked = new ArrayList<>(answers);
        ranked.sort(Comparator.comparing((Answer answer) -> answer != accepted)
                .thenComparing(Comparator.comparingInt(Answer::score).reversed()));
        return List.copyOf(ranked);
    }

    public QuestionSummary summary() {
        return new QuestionSummary(id(), title, authorId(), tags, score(), answers.size(), postedAt());
    }

    @Override
    protected ReputationEvent eventFor(VoteType vote) {
        return vote == VoteType.UP ? ReputationEvent.QUESTION_UPVOTED : ReputationEvent.QUESTION_DOWNVOTED;
    }
}
