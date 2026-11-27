package kvstore;

import java.time.Instant;
import java.util.Objects;

/**
 * One stored value and the moment it expires. It never changes, so a transaction can keep an old
 * entry to put back.
 */
record Entry(String value, Instant expiresAt) {
    /** The expiry time of an entry with no time to live: no clock ever reaches it. */
    static final Instant NEVER = Instant.MAX;

    Entry {
        Objects.requireNonNull(value, "value");
        Objects.requireNonNull(expiresAt, "expiresAt");
    }

    /** An entry that never expires. */
    Entry(String value) {
        this(value, NEVER);
    }

    /** True strictly before the expiry time: the entry is gone from that instant on. */
    boolean isLiveAt(Instant now) {
        return now.isBefore(expiresAt);
    }
}
