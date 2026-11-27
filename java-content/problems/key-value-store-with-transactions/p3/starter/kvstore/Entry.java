package kvstore;

import java.util.Objects;

/** One stored value. It never changes, so a transaction can keep an old entry to put back. */
record Entry(String value) {
    Entry {
        Objects.requireNonNull(value, "value");
    }
}
