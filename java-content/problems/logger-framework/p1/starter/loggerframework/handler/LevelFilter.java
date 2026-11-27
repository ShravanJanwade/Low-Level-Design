package loggerframework.handler;

import loggerframework.model.Level;
import loggerframework.model.LogRecord;

/** A gate in the chain: records below its level stop here, so no handler after it sees them. */
public final class LevelFilter extends LogHandler {

    public LevelFilter(Level minimum) {
        throw new UnsupportedOperationException("Part 1: keep the minimum level");
    }

    @Override
    protected boolean process(LogRecord record) {
        throw new UnsupportedOperationException("Part 1: pass the record on only if its level is at least the minimum");
    }
}
