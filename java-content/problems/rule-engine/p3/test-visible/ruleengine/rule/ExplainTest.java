package ruleengine.rule;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static ruleengine.condition.Conditions.amountOver;
import static ruleengine.condition.Conditions.category;
import static ruleengine.condition.Conditions.receipt;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ruleengine.engine.RuleEngine;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;
import ruleengine.parse.RuleParser;

@DisplayName("Rules, part 3: explanations and new kinds of rule")
class ExplainTest {
    private static final Rule BIG_MEAL = new ConditionRule("big-meal", 50, category(Category.MEALS).and(amountOver(7500)), Decision.REVIEW);

    @Test
    @DisplayName("the outcome explains which rule fired and why")
    void explainsTheRule() {
        Outcome outcome = new RuleEngine(List.of(BIG_MEAL), Decision.APPROVE).evaluate(expense(Category.MEALS, 9240));

        assertEquals("big-meal: category = MEALS AND amount > 7500", outcome.explanation());
    }

    @Test
    @DisplayName("the default outcome says that no rule applied")
    void explainsTheDefault() {
        Outcome outcome = new RuleEngine(List.of(BIG_MEAL), Decision.APPROVE).evaluate(expense(Category.OFFICE, 100));

        assertEquals("no rule applied, so the default APPROVE stands", outcome.explanation());
    }

    @Test
    @DisplayName("conditions describe themselves in the rule language")
    void describe() {
        assertEquals("category = TRAVEL", category(Category.TRAVEL).describe());
        assertEquals("receipt = no AND amount > 2500", receipt(false).and(amountOver(2500)).describe());
        assertEquals("category = MEALS OR category = TRAVEL", category(Category.MEALS).or(category(Category.TRAVEL)).describe());
    }

    @Test
    @DisplayName("rules read from text explain themselves with their own condition")
    void parsedRulesExplain() {
        List<Rule> rules = RuleParser.parse("big-trip; 40; REVIEW; category = TRAVEL AND amount > 30000 OR category = LODGING");

        Outcome outcome = new RuleEngine(rules, Decision.APPROVE).evaluate(expense(Category.LODGING, 100));

        assertEquals("big-trip: category = TRAVEL AND amount > 30000 OR category = LODGING", outcome.explanation());
    }

    @Test
    @DisplayName("a category limit rule gives its decision to an expense over its category's limit")
    void categoryLimit() {
        Rule limits = new CategoryLimitRule("limits", 30, Map.of(Category.OFFICE, 4000L), Decision.REVIEW);

        Outcome outcome = new RuleEngine(List.of(limits), Decision.APPROVE).evaluate(expense(Category.OFFICE, 4500));

        assertEquals(Decision.REVIEW, outcome.decision());
        assertEquals("limits: OFFICE limit is 4000 cents, and this expense is 4500", outcome.explanation());
    }

    @Test
    @DisplayName("a category limit rule leaves categories without a limit to the next rule")
    void categoryWithoutLimit() {
        Rule limits = new CategoryLimitRule("limits", 30, Map.of(Category.OFFICE, 4000L), Decision.REVIEW);

        Outcome outcome = new RuleEngine(List.of(limits, BIG_MEAL), Decision.APPROVE).evaluate(expense(Category.MEALS, 9240));

        assertEquals(Optional.of("big-meal"), outcome.ruleName());
    }

    @Test
    @DisplayName("a new kind of rule runs in the engine without any change to it")
    void anyKindOfRule() {
        Rule checkAna = new Rule() {
            @Override
            public String name() {
                return "only-ana";
            }

            @Override
            public int priority() {
                return 99;
            }

            @Override
            public Optional<Outcome> apply(Expense expense) {
                return expense.employee().equals("Ana")
                        ? Optional.of(Outcome.fromRule(name(), Decision.REVIEW, "Ana's claims are always checked"))
                        : Optional.empty();
            }
        };

        Outcome outcome = new RuleEngine(List.of(BIG_MEAL, checkAna), Decision.APPROVE).evaluate(expense(Category.OFFICE, 100));

        assertEquals("only-ana: Ana's claims are always checked", outcome.explanation());
    }

    private static Expense expense(Category category, long cents) {
        return new Expense("E1", "Ana", category, cents, true);
    }
}
