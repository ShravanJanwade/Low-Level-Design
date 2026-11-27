package ruleengine.parse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ruleengine.engine.RuleEngine;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.rule.Rule;

@DisplayName("RuleParser, part 2, hidden cases")
class RuleParserHiddenTest {
    @Test
    @DisplayName("a line needs exactly four parts")
    void fourParts() {
        refused("small; 10; APPROVE");
        refused("small; 10; APPROVE; amount < 1000; extra");
    }

    @Test
    @DisplayName("a rule needs a name and a condition")
    void nameAndCondition() {
        refused(" ; 10; APPROVE; amount < 1000");
        refused("small; 10; APPROVE;   ");
    }

    @Test
    @DisplayName("an unknown decision or a priority that is not a whole number is refused")
    void decisionAndPriority() {
        refused("small; 10; MAYBE; amount < 1000");
        refused("small; ten; APPROVE; amount < 1000");
        refused("small; 1.5; APPROVE; amount < 1000");
    }

    @Test
    @DisplayName("an unknown category, a receipt that is not yes or no, or an amount that is not whole cents is refused")
    void values() {
        refused("x; 1; REVIEW; category = FOOD");
        refused("x; 1; REVIEW; receipt = maybe");
        refused("x; 1; REVIEW; amount > 75.00");
        refused("x; 1; REVIEW; amount > -5");
    }

    @Test
    @DisplayName("an unknown field or operator is refused")
    void unknownClause() {
        refused("x; 1; REVIEW; employee = Ana");
        refused("x; 1; REVIEW; amount = 500");
        refused("x; 1; REVIEW; category > MEALS");
    }

    @Test
    @DisplayName("AND and OR are keywords only in capitals, and none may dangle")
    void keywords() {
        refused("x; 1; REVIEW; category = MEALS and amount > 500");
        refused("x; 1; REVIEW; category = MEALS OR");
        refused("x; 1; REVIEW; AND category = MEALS");
    }

    @Test
    @DisplayName("negative priorities are allowed")
    void negativePriority() {
        assertEquals(-3, RuleParser.parse("late; -3; APPROVE; amount < 1000").get(0).priority());
    }

    @Test
    @DisplayName("an empty text has no rules")
    void empty() {
        assertEquals(List.of(), RuleParser.parse(""));
    }

    @Test
    @DisplayName("rules of equal priority keep the order they had in the text")
    void fileOrder() {
        List<Rule> rules = RuleParser.parse("first; 5; REVIEW; amount > 100\nsecond; 5; REJECT; amount > 100");

        assertEquals("first",
                new RuleEngine(rules, Decision.APPROVE).evaluate(expense(Category.MEALS, 500)).ruleName().orElseThrow());
    }

    @Test
    @DisplayName("several OR groups and several AND clauses combine")
    void longCondition() {
        Rule rule = RuleParser.parse(
                "x; 1; REVIEW; category = MEALS AND amount > 100 OR category = TRAVEL OR receipt = no AND amount > 900").get(0);

        assertEquals(true, rule.apply(expense(Category.MEALS, 200)).isPresent());
        assertEquals(true, rule.apply(expense(Category.TRAVEL, 50)).isPresent());
        assertEquals(false, rule.apply(expense(Category.OFFICE, 950)).isPresent());
        assertEquals(true, rule.apply(new Expense("E2", "Ben", Category.OFFICE, 950, false)).isPresent());
    }

    private static void refused(String text) {
        assertThrows(RuleFormatException.class, () -> RuleParser.parse(text), text);
    }

    private static Expense expense(Category category, long cents) {
        return new Expense("E1", "Ana", category, cents, true);
    }
}
