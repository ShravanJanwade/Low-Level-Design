package ruleengine.parse;

/** Thrown when a line of rule text cannot be read; the message and line() name the line. */
public final class RuleFormatException extends RuntimeException {
    private final int line;

    public RuleFormatException(int line, String problem) {
        super("Line " + line + ": " + problem);
        this.line = line;
    }

    /** The number of the line that could not be read, counting from 1. */
    public int line() {
        return line;
    }
}
