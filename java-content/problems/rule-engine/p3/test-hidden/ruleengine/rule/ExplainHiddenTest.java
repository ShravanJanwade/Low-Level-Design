package ruleengine.rule;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static ruleengine.condition.Conditions.amountOver;
import static ruleengine.condition.Conditions.amountUnder;
import static ruleengine.condition.Conditions.category;
import static ruleengine.condition.Conditions.receipt;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ruleengine.engine.RuleEngine;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;

@DisplayName("Rules, part 3: explanations and new kinds of rule, hidden cases")
class ExplainHiddenTest {
    @Test
    @DisplayName("an OR inside an AND is described with brackets")
    void bracketsForOrInsideAnd() {
        assertEquals("(category = MEALS OR category = TRAVEL) AND amount > 100",
                category(Category.MEALS).or(category(Category.TRAVEL)).and(amountOver(100)).describe());
    }

    @Test
    @DisplayName("NOT is described in front of its condition")
    void describeNot() {
        assertEquals("NOT (receipt = yes)", receipt(true).not().describe());
        assertEquals("amount < 1000", amountUnder(1000).describe());
    }

    @Test
    @DisplayName("an amount equal to the category limit passes")
    void atTheLimit() {
        Rule limits = new CategoryLimitRule("limits", 30, Map.of(Category.OFFICE, 4000L), Decision.REVIEW);

        assertEquals(Optional.empty(), limits.apply(expense(Category.OFFICE, 4000)));
    }

    @Test
    @DisplayName("a category limit rule needs a name, at least one limit, and no negative limit")
    void categoryLimitValidation() {
        assertThrows(IllegalArgumentException.class,
                () -> new CategoryLimitRule(" ", 1, Map.of(Category.OFFICE, 1L), Decision.REVIEW));
        assertThrows(IllegalArgumentException.class, () -> new CategoryLimitRule("x", 1, Map.of(), Decision.REVIEW));
        assertThrows(IllegalArgumentException.class,
                () -> new CategoryLimitRule("x", 1, Map.of(Category.OFFICE, -1L), Decision.REVIEW));
        assertThrows(NullPointerException.class, () -> new CategoryLimitRule("x", 1, null, Decision.REVIEW));
    }

    @Test
    @DisplayName("changing the caller's map of limits later changes nothing")
    void limitsAreCopied() {
        Map<Category, Long> limits = new HashMap<>(Map.of(Category.OFFICE, 4000L));
        Rule rule = new CategoryLimitRule("limits", 30, limits, Decision.REVIEW);

        limits.put(Category.OFFICE, 10L);

        assertEquals(Optional.empty(), rule.apply(expense(Category.OFFICE, 4000)));
    }

    @Test
    @DisplayName("condition rules and category limit rules mix in priority order")
    void mixedKinds() {
        Rule limits = new CategoryLimitRule("limits", 30, Map.of(Category.MEALS, 5000L), Decision.REVIEW);
        Rule noReceipt = new ConditionRule("no-receipt", 100, receipt(false), Decision.REJECT);
        Rule small = new ConditionRule("small", 10, amountUnder(1000), Decision.APPROVE);
        RuleEngine engine = new RuleEngine(List.of(small, limits, noReceipt), Decision.APPROVE);

        assertEquals(Optional.of("no-receipt"), engine.evaluate(new Expense("E2", "Ben", Category.MEALS, 9000, false)).ruleName());
        assertEquals(Optional.of("limits"), engine.evaluate(expense(Category.MEALS, 9000)).ruleName());
        assertEquals(Optional.of("small"), engine.evaluate(expense(Category.MEALS, 900)).ruleName());
    }

    @Test
    @DisplayName("an outcome's reason stands on its own without the rule name")
    void reasonAlone() {
        Rule rule = new ConditionRule("big", 1, amountOver(100), Decision.REVIEW);

        assertEquals("amount > 100", rule.apply(expense(Category.MEALS, 500)).orElseThrow().reason());
    }

    private static Expense expense(Category category, long cents) {
        return new Expense("E1", "Ana", category, cents, true);
    }
}
