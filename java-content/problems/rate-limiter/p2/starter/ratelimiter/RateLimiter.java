package ratelimiter;

import java.time.Clock;
import java.util.Map;

/**
 * Decides whether each client's request may go ahead. Part 2: give every client a limiter of its
 * own, built from its policy, or from the default policy for clients without one.
 */
public final class RateLimiter {

    /** Creates a limiter that gives every client {@code defaultPolicy}. */
    public RateLimiter(LimitPolicy defaultPolicy, Clock clock) {
        throw new UnsupportedOperationException(
                "Part 2: keep the default policy and the clock; no client has a policy of its own");
    }

    /** Creates a limiter with a policy for some clients and {@code defaultPolicy} for the rest. */
    public RateLimiter(
            LimitPolicy defaultPolicy, Map<String, LimitPolicy> clientPolicies, Clock clock) {
        throw new UnsupportedOperationException(
                "Part 2: keep a copy of the client policies, the default policy and the clock");
    }

    /** True if this request from {@code clientId} may go ahead; false if it is over the limit. */
    public boolean allow(String clientId) {
        throw new UnsupportedOperationException(
                "Part 2: find or build the client's own limiter, then ask it");
    }
}
