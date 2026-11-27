package ratelimiter;

import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;

/** Per-client limits: each client gets its own algorithm, made on its first request from the configured plan. */
public final class RateLimiter {
    private final Map<String, RateLimitAlgorithm> byClient = new HashMap<>();
    private final Function<String, RateLimitAlgorithm> algorithmFor;

    public RateLimiter(Function<String, RateLimitAlgorithm> algorithmFor) {
        this.algorithmFor = Objects.requireNonNull(algorithmFor, "algorithmFor");
    }

    /** True when this client's next request may go through. */
    public boolean allow(String clientId) {
        Objects.requireNonNull(clientId, "clientId");
        return byClient.computeIfAbsent(clientId, algorithmFor).tryAcquire();
    }
}
