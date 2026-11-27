package loggerframework.format;

import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import loggerframework.model.LogRecord;

/**
 * A Formatter that wraps another one and masks anything that looks like a card number, keeping only
 * the last four digits. It works with any format, so a new format never needs its own masking.
 */
public final class RedactingFormatter implements Formatter {
    /** A run of 13 to 19 digits, the lengths card numbers come in. */
    private static final Pattern CARD = Pattern.compile("(?<!\\d)\\d{9,15}(\\d{4})(?!\\d)");

    private final Formatter inner;

    public RedactingFormatter(Formatter inner) {
        this.inner = Objects.requireNonNull(inner, "inner");
    }

    @Override
    public String format(LogRecord record) {
        Matcher card = CARD.matcher(inner.format(record));
        StringBuilder out = new StringBuilder();
        while (card.find()) {
            card.appendReplacement(out, "****" + card.group(1));
        }
        card.appendTail(out);
        return out.toString();
    }
}
