package qasite.model;

import java.time.Instant;
import java.util.List;
import java.util.Objects;

/** An answer to one question. Being accepted earns its author points, unless they asked the question. */
public final class Answer extends Post {
    private final Question question;

    public Answer(String id, String authorId, Question question, String body, Instant answeredAt) {
        super(id, authorId, body, answeredAt);
        this.question = Objects.requireNonNull(question, "question");
    }

    public Question question() {
        return question;
    }

    @Override
    protected ReputationEvent eventFor(VoteType vote) {
        return vote == VoteType.UP ? ReputationEvent.ANSWER_UPVOTED : ReputationEvent.ANSWER_DOWNVOTED;
    }

    @Override
    protected List<ReputationEvent> extraEvents() {
        boolean accepted = question.acceptedAnswer().filter(answer -> answer == this).isPresent();
        boolean ownQuestion = question.authorId().equals(authorId());
        return accepted && !ownQuestion ? List.of(ReputationEvent.ANSWER_ACCEPTED) : List.of();
    }
}
