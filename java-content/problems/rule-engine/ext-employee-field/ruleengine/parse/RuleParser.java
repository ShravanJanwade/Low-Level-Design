package ruleengine.parse;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import ruleengine.condition.Condition;
import ruleengine.condition.Conditions;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.rule.ConditionRule;
import ruleengine.rule.Rule;

/** Reads rules written one per line as: name; priority; DECISION; condition. */
public final class RuleParser {
    private static final Pattern OR = Pattern.compile("\\s+OR\\s+");
    private static final Pattern AND = Pattern.compile("\\s+AND\\s+");
    private static final Pattern CLAUSE = Pattern.compile("(\\w+)\\s*([=<>])\\s*(\\S+)");
    private static final Pattern DIGITS = Pattern.compile("[0-9]+");

    private RuleParser() {}

    /** Every rule in the text, in order; blank lines and lines starting with # are skipped. */
    public static List<Rule> parse(String text) {
        Objects.requireNonNull(text, "text");
        List<Rule> rules = new ArrayList<>();
        String[] lines = text.split("\\R", -1);
        for (int i = 0; i < lines.length; i++) {
            String line = lines[i].strip();
            if (!line.isEmpty() && !line.startsWith("#")) {
                rules.add(rule(line, i + 1));
            }
        }
        return rules;
    }

    private static Rule rule(String line, int number) {
        String[] parts = line.split(";", -1);
        if (parts.length != 4) {
            throw new RuleFormatException(number, "expected name; priority; decision; condition");
        }
        String name = parts[0].strip();
        if (name.isEmpty()) {
            throw new RuleFormatException(number, "the rule needs a name");
        }
        int priority = priority(parts[1].strip(), number);
        Decision decision = decision(parts[2].strip(), number);
        return new ConditionRule(name, priority, condition(parts[3].strip(), number), decision);
    }

    /** Clauses joined by AND form groups, and groups joined by OR form the condition, so AND binds tighter. */
    private static Condition condition(String text, int number) {
        if (text.isEmpty()) {
            throw new RuleFormatException(number, "the rule needs a condition");
        }
        Condition anyGroup = null;
        for (String group : OR.split(text)) {
            Condition everyClause = null;
            for (String clause : AND.split(group)) {
                Condition next = clause(clause.strip(), number);
                everyClause = everyClause == null ? next : everyClause.and(next);
            }
            anyGroup = anyGroup == null ? everyClause : anyGroup.or(everyClause);
        }
        return anyGroup;
    }

    /** One clause: a field, an operator and a value, such as "amount > 7500". */
    private static Condition clause(String text, int number) {
        Matcher clause = CLAUSE.matcher(text);
        if (!clause.matches()) {
            throw new RuleFormatException(number, "cannot read the clause \"" + text + "\"");
        }
        String value = clause.group(3);
        return switch (clause.group(1) + " " + clause.group(2)) {
            case "category =" -> Conditions.category(category(value, number));
            case "amount >" -> Conditions.amountOver(cents(value, number));
            case "amount <" -> Conditions.amountUnder(cents(value, number));
            case "receipt =" -> Conditions.receipt(yesOrNo(value, number));
            case "employee =" -> Conditions.employee(value);
            default -> throw new RuleFormatException(number, "no clause starts with \"" + clause.group(1) + " "
                    + clause.group(2) + "\"");
        };
    }

    private static int priority(String text, int number) {
        try {
            return Integer.parseInt(text);
        } catch (NumberFormatException notANumber) {
            throw new RuleFormatException(number, "the priority must be a whole number, not \"" + text + "\"");
        }
    }

    private static Decision decision(String text, int number) {
        try {
            return Decision.valueOf(text);
        } catch (IllegalArgumentException unknown) {
            throw new RuleFormatException(number, "no decision is called \"" + text + "\"");
        }
    }

    private static Category category(String text, int number) {
        try {
            return Category.valueOf(text);
        } catch (IllegalArgumentException unknown) {
            throw new RuleFormatException(number, "no category is called \"" + text + "\"");
        }
    }

    private static long cents(String text, int number) {
        if (!DIGITS.matcher(text).matches()) {
            throw new RuleFormatException(number, "an amount is a whole number of cents, not \"" + text + "\"");
        }
        return Long.parseLong(text);
    }

    private static boolean yesOrNo(String text, int number) {
        if (!text.equals("yes") && !text.equals("no")) {
            throw new RuleFormatException(number, "receipt is yes or no, not \"" + text + "\"");
        }
        return text.equals("yes");
    }
}
