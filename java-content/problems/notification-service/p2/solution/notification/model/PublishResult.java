package notification.model;

import java.util.List;

/** What one publish did: how many messages went out, and a line for each one that could not be delivered. */
public record PublishResult(int delivered, List<String> failures) {
    public PublishResult {
        if (delivered < 0) {
            throw new IllegalArgumentException("delivered cannot be negative: " + delivered);
        }
        failures = List.copyOf(failures);
    }
}
