package ruleengine.parse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ruleengine.engine.RuleEngine;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;
import ruleengine.rule.Rule;

@DisplayName("RuleParser, part 2")
class RuleParserTest {
    private static final String RULES = """
            small; 10; APPROVE; amount < 1000
            big-meal; 50; REVIEW; category = MEALS AND amount > 7500
            no-receipt; 100; REJECT; receipt = no AND amount > 2500
            """;

    @Test
    @DisplayName("rule text becomes rules the engine runs by priority")
    void textBecomesRules() {
        RuleEngine engine = new RuleEngine(RuleParser.parse(RULES), Decision.APPROVE);

        assertOutcome("big-meal", Decision.REVIEW, engine.evaluate(expense(Category.MEALS, 9240, true)));
        assertOutcome("no-receipt", Decision.REJECT, engine.evaluate(expense(Category.MEALS, 9240, false)));
        assertOutcome("small", Decision.APPROVE, engine.evaluate(expense(Category.OFFICE, 800, false)));
        Outcome byDefault = engine.evaluate(expense(Category.OFFICE, 4500, true));
        assertEquals(Decision.APPROVE, byDefault.decision());
        assertEquals(Optional.empty(), byDefault.ruleName());
    }

    @Test
    @DisplayName("AND binds tighter than OR")
    void andBindsTighter() {
        List<Rule> rules = RuleParser.parse("trip; 1; REVIEW; category = TRAVEL AND amount > 500 OR category = LODGING");
        RuleEngine engine = new RuleEngine(rules, Decision.APPROVE);

        assertEquals(Decision.REVIEW, engine.evaluate(expense(Category.LODGING, 100, true)).decision());
        assertEquals(Decision.APPROVE, engine.evaluate(expense(Category.TRAVEL, 100, true)).decision());
        assertEquals(Decision.REVIEW, engine.evaluate(expense(Category.TRAVEL, 900, true)).decision());
    }

    @Test
    @DisplayName("blank lines and lines starting with # are skipped")
    void commentsAndBlankLines() {
        List<Rule> rules = RuleParser.parse("# expense rules\n\nsmall; 10; APPROVE; amount < 1000\n   \n");

        assertEquals(1, rules.size());
        assertEquals("small", rules.get(0).name());
        assertEquals(10, rules.get(0).priority());
    }

    @Test
    @DisplayName("every clause of the format is understood: category, amount above and below, and receipt")
    void everyClause() {
        Rule rule = RuleParser.parse("all; 1; REJECT; category = OFFICE AND amount > 100 AND amount < 200 AND receipt = yes")
                .get(0);

        assertEquals(true, rule.apply(expense(Category.OFFICE, 150, true)).isPresent());
        assertEquals(false, rule.apply(expense(Category.OFFICE, 150, false)).isPresent());
        assertEquals(false, rule.apply(expense(Category.OFFICE, 250, true)).isPresent());
        assertEquals(false, rule.apply(expense(Category.MEALS, 150, true)).isPresent());
    }

    @Test
    @DisplayName("a line that cannot be read is refused, naming its line number")
    void badLineNamesItsNumber() {
        RuleFormatException refused = assertThrows(RuleFormatException.class,
                () -> RuleParser.parse("small; 10; APPROVE; amount < 1000\n\nbig; high; REVIEW; amount > 5000"));

        assertEquals(3, refused.line());
    }

    @Test
    @DisplayName("spaces around the parts of a line are ignored")
    void spaces() {
        Rule rule = RuleParser.parse("   small ;10;  APPROVE ;   amount<1000   ").get(0);

        assertEquals("small", rule.name());
        assertEquals(true, rule.apply(expense(Category.OFFICE, 999, true)).isPresent());
    }

    private static void assertOutcome(String rule, Decision decision, Outcome actual) {
        assertEquals(decision, actual.decision());
        assertEquals(Optional.of(rule), actual.ruleName());
    }

    private static Expense expense(Category category, long cents, boolean receipt) {
        return new Expense("E1", "Ana", category, cents, receipt);
    }
}
