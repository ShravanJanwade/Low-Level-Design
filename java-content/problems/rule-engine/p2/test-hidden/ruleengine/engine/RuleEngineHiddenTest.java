package ruleengine.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static ruleengine.condition.Conditions.amountOver;
import static ruleengine.condition.Conditions.amountUnder;
import static ruleengine.condition.Conditions.category;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.rule.ConditionRule;
import ruleengine.rule.Rule;

@DisplayName("RuleEngine, part 1, hidden cases")
class RuleEngineHiddenTest {
    @Test
    @DisplayName("amountOver is strictly more: an amount of exactly the limit does not match")
    void amountOverIsStrict() {
        assertFalse(amountOver(7500).test(expense(Category.MEALS, 7500)));
        assertFalse(amountUnder(7500).test(expense(Category.MEALS, 7500)));
    }

    @Test
    @DisplayName("an engine with no rules always gives the default")
    void noRules() {
        RuleEngine engine = new RuleEngine(List.of(), Decision.REVIEW);

        assertEquals(Decision.REVIEW, engine.evaluate(expense(Category.MEALS, 100)).decision());
    }

    @Test
    @DisplayName("two rules with the same name are refused")
    void duplicateNames() {
        Rule a = new ConditionRule("limit", 1, amountOver(100), Decision.REVIEW);
        Rule b = new ConditionRule("limit", 2, amountOver(200), Decision.REJECT);

        assertThrows(IllegalArgumentException.class, () -> new RuleEngine(List.of(a, b), Decision.APPROVE));
    }

    @Test
    @DisplayName("a missing expense, rule list or default is refused")
    void nulls() {
        RuleEngine engine = new RuleEngine(List.of(), Decision.APPROVE);

        assertThrows(NullPointerException.class, () -> engine.evaluate(null));
        assertThrows(NullPointerException.class, () -> new RuleEngine(null, Decision.APPROVE));
        assertThrows(NullPointerException.class, () -> new RuleEngine(List.of(), null));
    }

    @Test
    @DisplayName("changing the caller's list later does not change the engine")
    void copiesTheRules() {
        List<Rule> rules = new ArrayList<>();
        RuleEngine engine = new RuleEngine(rules, Decision.APPROVE);

        rules.add(new ConditionRule("all", 1, amountOver(0), Decision.REJECT));

        assertEquals(Decision.APPROVE, engine.evaluate(expense(Category.MEALS, 100)).decision());
    }

    @Test
    @DisplayName("a negative priority runs after a priority of zero")
    void negativePriority() {
        Rule late = new ConditionRule("late", -5, amountOver(0), Decision.REJECT);
        Rule early = new ConditionRule("early", 0, amountOver(0), Decision.REVIEW);

        assertEquals(Optional.of("early"),
                new RuleEngine(List.of(late, early), Decision.APPROVE).evaluate(expense(Category.MEALS, 100)).ruleName());
    }

    @Test
    @DisplayName("a lower-priority rule still decides when no higher one applies")
    void fallsThrough() {
        Rule meals = new ConditionRule("meals", 9, category(Category.MEALS), Decision.REVIEW);
        Rule anything = new ConditionRule("anything", 1, amountOver(0), Decision.REJECT);

        assertEquals(Optional.of("anything"),
                new RuleEngine(List.of(meals, anything), Decision.APPROVE).evaluate(expense(Category.TRAVEL, 100)).ruleName());
    }

    @Test
    @DisplayName("not and or can be chained in any order")
    void chaining() {
        Expense meal = expense(Category.MEALS, 500);

        assertEquals(true, category(Category.TRAVEL).or(category(Category.MEALS)).test(meal));
        assertEquals(false, category(Category.MEALS).not().test(meal));
        assertEquals(true, category(Category.MEALS).not().not().test(meal));
        assertEquals(false, category(Category.MEALS).and(amountOver(500)).test(meal));
    }

    @Test
    @DisplayName("a rule needs a name")
    void ruleNeedsAName() {
        assertThrows(IllegalArgumentException.class, () -> new ConditionRule(" ", 1, amountOver(0), Decision.APPROVE));
    }

    private static Expense expense(Category category, long cents) {
        return new Expense("E1", "Ana", category, cents, true);
    }
}
