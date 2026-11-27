package dailygrind.receipts;

import java.util.Collections;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.TreeMap;
import java.util.function.Supplier;

/** The receipt formats the café knows, by name. Formats register here; this class never changes. */
public final class ReceiptFormats {
    private final Map<String, Supplier<ReceiptWriter>> makers = new TreeMap<>();

    /** Adds a format. Every call to the maker must return a new writer. */
    public void register(String name, Supplier<ReceiptWriter> maker) {
        Objects.requireNonNull(name, "name");
        Objects.requireNonNull(maker, "maker");
        if (makers.putIfAbsent(name, maker) != null) {
            throw new IllegalArgumentException("Format " + name + " is already registered");
        }
    }

    /** The maker for a format name, or an error that lists every name it knows. */
    public Supplier<ReceiptWriter> maker(String name) {
        Supplier<ReceiptWriter> maker = makers.get(name);
        if (maker == null) {
            throw new IllegalArgumentException(
                    "Unknown receipt format: " + name + ". Known formats: " + names());
        }
        return maker;
    }

    /** The registered names, in alphabetical order. */
    public Set<String> names() {
        return Collections.unmodifiableSet(makers.keySet());
    }
}
