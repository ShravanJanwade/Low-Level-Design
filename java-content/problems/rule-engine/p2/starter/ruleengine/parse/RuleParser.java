package ruleengine.parse;

import java.util.List;
import ruleengine.rule.Rule;

/** Reads rules written one per line as: name; priority; DECISION; condition. */
public final class RuleParser {
    private RuleParser() {}

    /** Every rule in the text, in order; blank lines and lines starting with # are skipped. */
    public static List<Rule> parse(String text) {
        throw new UnsupportedOperationException("Part 2: read each line into a rule, and its condition into a tree");
    }
}
