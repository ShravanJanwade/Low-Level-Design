package qasite.model;

import java.util.LinkedHashSet;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;

/** The tag rules in one place: trimmed, lower case, and only letters, digits and hyphens. */
public final class Tags {
    private static final Pattern TAG = Pattern.compile("[a-z0-9-]+");

    private Tags() {}

    /** The tags in their standard form, in the order given, with repeats merged. */
    public static Set<String> normalize(Set<String> tags) {
        Set<String> clean = new LinkedHashSet<>();
        for (String tag : Objects.requireNonNull(tags, "tags")) {
            String normal = Objects.requireNonNull(tag, "tag").trim().toLowerCase(Locale.ROOT);
            if (!TAG.matcher(normal).matches()) {
                throw new IllegalArgumentException("A tag may hold only letters, digits and hyphens: '" + tag + "'");
            }
            clean.add(normal);
        }
        return clean;
    }
}
