package ruleengine.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static ruleengine.condition.Conditions.amountOver;
import static ruleengine.condition.Conditions.amountUnder;
import static ruleengine.condition.Conditions.category;
import static ruleengine.condition.Conditions.receipt;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;
import ruleengine.rule.ConditionRule;
import ruleengine.rule.Rule;

@DisplayName("RuleEngine, part 1")
class RuleEngineTest {
    private static final Rule NO_RECEIPT = new ConditionRule("no-receipt", 100, receipt(false).and(amountOver(2500)), Decision.REJECT);
    private static final Rule BIG_MEAL = new ConditionRule("big-meal", 50, category(Category.MEALS).and(amountOver(7500)), Decision.REVIEW);

    @Test
    @DisplayName("when no rule applies, the default decision is the outcome")
    void defaultDecision() {
        RuleEngine engine = new RuleEngine(List.of(NO_RECEIPT, BIG_MEAL), Decision.APPROVE);

        Outcome outcome = engine.evaluate(expense(Category.OFFICE, 4500, true));

        assertEquals(Decision.APPROVE, outcome.decision());
        assertEquals(Optional.empty(), outcome.ruleName());
    }

    @Test
    @DisplayName("a rule that applies gives its decision and its name")
    void ruleApplies() {
        RuleEngine engine = new RuleEngine(List.of(NO_RECEIPT, BIG_MEAL), Decision.APPROVE);

        Outcome outcome = engine.evaluate(expense(Category.MEALS, 9240, true));

        assertEquals(Decision.REVIEW, outcome.decision());
        assertEquals(Optional.of("big-meal"), outcome.ruleName());
    }

    @Test
    @DisplayName("the highest-priority rule that applies wins, whatever the list order")
    void priorityWins() {
        RuleEngine engine = new RuleEngine(List.of(BIG_MEAL, NO_RECEIPT), Decision.APPROVE);

        Outcome outcome = engine.evaluate(expense(Category.MEALS, 9240, false));

        assertEquals(Decision.REJECT, outcome.decision());
        assertEquals(Optional.of("no-receipt"), outcome.ruleName());
    }

    @Test
    @DisplayName("rules with the same priority run in the order they were given")
    void tiesKeepOrder() {
        Rule first = new ConditionRule("first", 5, amountOver(100), Decision.REVIEW);
        Rule second = new ConditionRule("second", 5, amountOver(100), Decision.REJECT);

        Outcome outcome = new RuleEngine(List.of(first, second), Decision.APPROVE).evaluate(expense(Category.OFFICE, 500, true));

        assertEquals(Optional.of("first"), outcome.ruleName());
    }

    @Test
    @DisplayName("and, or and not combine conditions")
    void combinators() {
        Rule trip = new ConditionRule("trip", 1,
                category(Category.TRAVEL).or(category(Category.LODGING)).and(amountUnder(1000).not()), Decision.REVIEW);
        RuleEngine engine = new RuleEngine(List.of(trip), Decision.APPROVE);

        assertEquals(Decision.REVIEW, engine.evaluate(expense(Category.LODGING, 5000, true)).decision());
        assertEquals(Decision.APPROVE, engine.evaluate(expense(Category.LODGING, 500, true)).decision());
        assertEquals(Decision.APPROVE, engine.evaluate(expense(Category.MEALS, 5000, true)).decision());
    }

    @Test
    @DisplayName("each basic condition asks about one field of the expense")
    void basicConditions() {
        Expense meal = expense(Category.MEALS, 3000, false);

        assertEquals(true, category(Category.MEALS).test(meal));
        assertEquals(false, category(Category.TRAVEL).test(meal));
        assertEquals(true, amountOver(2999).test(meal));
        assertEquals(true, amountUnder(3001).test(meal));
        assertEquals(true, receipt(false).test(meal));
        assertEquals(false, receipt(true).test(meal));
    }

    private static Expense expense(Category category, long cents, boolean receipt) {
        return new Expense("E1", "Ana", category, cents, receipt);
    }
}
