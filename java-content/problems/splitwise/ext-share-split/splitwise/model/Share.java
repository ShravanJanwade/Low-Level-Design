package splitwise.model;

import java.util.Objects;

/** One participant's part of an expense, in cents. */
public record Share(String member, long cents) {
    public Share {
        Objects.requireNonNull(member, "member");
        if (cents < 0) {
            throw new IllegalArgumentException(
                    "A share cannot be negative, got " + cents + " cents for " + member);
        }
    }
}
