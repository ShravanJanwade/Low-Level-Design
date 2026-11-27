package loggerframework.handler;

import java.util.Objects;
import loggerframework.model.Level;
import loggerframework.model.LogRecord;

/** A gate in the chain: records below its level stop here, so no handler after it sees them. */
public final class LevelFilter extends LogHandler {
    private final Level minimum;

    public LevelFilter(Level minimum) {
        this.minimum = Objects.requireNonNull(minimum, "minimum");
    }

    @Override
    protected boolean process(LogRecord record) {
        return record.level().atLeast(minimum);
    }
}
