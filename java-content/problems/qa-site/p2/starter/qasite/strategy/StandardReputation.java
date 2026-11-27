package qasite.strategy;

import qasite.model.ReputationEvent;

/** Today's rules: up votes earn 5 on a question and 10 on an answer, down votes cost 2, acceptance earns 15. */
public final class StandardReputation implements ReputationPolicy {
    @Override
    public int points(ReputationEvent event) {
        throw new UnsupportedOperationException("Part 2: the points this event is worth under today's rules");
    }
}
