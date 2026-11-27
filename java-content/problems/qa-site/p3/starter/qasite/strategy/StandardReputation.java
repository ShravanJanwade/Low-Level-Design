package qasite.strategy;

import java.util.Objects;
import qasite.model.ReputationEvent;

/** Today's rules: up votes earn 5 on a question and 10 on an answer, down votes cost 2, acceptance earns 15. */
public final class StandardReputation implements ReputationPolicy {
    private static final int QUESTION_UP_VOTE = 5;
    private static final int ANSWER_UP_VOTE = 10;
    private static final int DOWN_VOTE = -2;
    private static final int ACCEPTED_ANSWER = 15;

    @Override
    public int points(ReputationEvent event) {
        return switch (Objects.requireNonNull(event, "event")) {
            case QUESTION_UPVOTED -> QUESTION_UP_VOTE;
            case ANSWER_UPVOTED -> ANSWER_UP_VOTE;
            case QUESTION_DOWNVOTED, ANSWER_DOWNVOTED -> DOWN_VOTE;
            case ANSWER_ACCEPTED -> ACCEPTED_ANSWER;
        };
    }
}
