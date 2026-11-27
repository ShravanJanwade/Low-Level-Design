package ratelimiter;

import java.time.Clock;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;

/**
 * Decides whether each client's request may go ahead. Every client gets a limiter of its own the
 * first time it calls, built from its policy, or from the default policy for clients without one.
 */
public final class RateLimiter {
    private final LimitPolicy defaultPolicy;
    private final Map<String, LimitPolicy> policies;
    private final Clock clock;
    private final Map<String, Limiter> limiters = new HashMap<>();

    /** Creates a limiter that gives every client {@code defaultPolicy}. */
    public RateLimiter(LimitPolicy defaultPolicy, Clock clock) {
        this(defaultPolicy, Map.of(), clock);
    }

    /** Creates a limiter with a policy for some clients and {@code defaultPolicy} for the rest. */
    public RateLimiter(
            LimitPolicy defaultPolicy, Map<String, LimitPolicy> clientPolicies, Clock clock) {
        this.defaultPolicy = Objects.requireNonNull(defaultPolicy, "defaultPolicy");
        this.policies = Map.copyOf(clientPolicies);
        this.clock = Objects.requireNonNull(clock, "clock");
    }

    /** True if this request from {@code clientId} may go ahead; false if it is over the limit. */
    public boolean allow(String clientId) {
        Objects.requireNonNull(clientId, "clientId");
        return limiters.computeIfAbsent(clientId, this::newLimiter).tryAcquire();
    }

    private Limiter newLimiter(String clientId) {
        return policies.getOrDefault(clientId, defaultPolicy).newLimiter(clock);
    }
}
