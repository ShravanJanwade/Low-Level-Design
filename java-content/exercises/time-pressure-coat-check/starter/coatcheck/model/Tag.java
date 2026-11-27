package coatcheck.model;

import java.util.Objects;

/** The tag a guest gets for a coat: the number of the hook it hangs on, and whose coat it is. */
public record Tag(int hook, String guest) {
    public Tag {
        if (hook < 1) {
            throw new IllegalArgumentException("hook numbers start at 1: " + hook);
        }
        Objects.requireNonNull(guest, "guest");
    }
}
