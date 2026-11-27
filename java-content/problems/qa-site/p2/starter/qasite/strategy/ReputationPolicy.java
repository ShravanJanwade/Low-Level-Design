package qasite.strategy;

import qasite.model.ReputationEvent;

/** How many points each reputation event is worth. The rules change, so the site asks this interface. */
@FunctionalInterface
public interface ReputationPolicy {
    int points(ReputationEvent event);
}
