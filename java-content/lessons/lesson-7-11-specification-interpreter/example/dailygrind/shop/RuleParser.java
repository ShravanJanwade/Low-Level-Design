package dailygrind.shop;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Reads a rule such as origin = "Kenya" AND price < 20 into a tree of specifications. */
public final class RuleParser {
    private static final Pattern TOKEN = Pattern.compile("\"[^\"]*\"|[<=]|\\w+");
    private static final long CENTS_PER_DOLLAR = 100;

    private final List<String> tokens;
    private int position;

    private RuleParser(List<String> tokens) {
        this.tokens = tokens;
    }

    public static Specification<Bean> parse(String text) {
        RuleParser parser = new RuleParser(tokenize(text));
        Specification<Bean> rule = parser.anyOf();
        if (parser.position < parser.tokens.size()) {
            throw new IllegalArgumentException("unexpected " + parser.tokens.get(parser.position));
        }
        return rule;
    }

    private static List<String> tokenize(String text) {
        List<String> tokens = new ArrayList<>();
        Matcher matcher = TOKEN.matcher(text);
        while (matcher.find()) {
            tokens.add(matcher.group());
        }
        return tokens;
    }

    /** anyOf := allOf ( "OR" allOf )* */
    private Specification<Bean> anyOf() {
        Specification<Bean> rule = allOf();
        while (accept("OR")) {
            rule = rule.or(allOf());
        }
        return rule;
    }

    /** allOf := single ( "AND" single )* */
    private Specification<Bean> allOf() {
        Specification<Bean> rule = single();
        while (accept("AND")) {
            rule = rule.and(single());
        }
        return rule;
    }

    /** single := "NOT" single | comparison */
    private Specification<Bean> single() {
        return accept("NOT") ? single().not() : comparison();
    }

    /** comparison := "origin" "=" text | "price" "<" dollars */
    private Specification<Bean> comparison() {
        String field = next();
        if (field.equals("origin") && accept("=")) {
            String quoted = next();
            return new OriginIs(quoted.substring(1, quoted.length() - 1));
        }
        if (field.equals("price") && accept("<")) {
            return new PriceBelow(Long.parseLong(next()) * CENTS_PER_DOLLAR);
        }
        throw new IllegalArgumentException("cannot read a rule that starts at " + field);
    }

    private boolean accept(String expected) {
        if (position < tokens.size() && tokens.get(position).equals(expected)) {
            position++;
            return true;
        }
        return false;
    }

    private String next() {
        if (position >= tokens.size()) {
            throw new IllegalArgumentException("the rule ends too early");
        }
        return tokens.get(position++);
    }
}
