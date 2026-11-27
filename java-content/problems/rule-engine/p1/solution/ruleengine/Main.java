package ruleengine;

import static ruleengine.condition.Conditions.amountOver;
import static ruleengine.condition.Conditions.amountUnder;
import static ruleengine.condition.Conditions.category;
import static ruleengine.condition.Conditions.receipt;

import java.util.List;
import ruleengine.engine.RuleEngine;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.model.Outcome;
import ruleengine.rule.ConditionRule;
import ruleengine.rule.Rule;

/** Runs part 1: four expense rules built in code, applied by priority to five claims. */
public final class Main {
    public static void main(String[] args) {
        List<Rule> rules = List.of(
                new ConditionRule("small", 10, amountUnder(1000), Decision.APPROVE),
                new ConditionRule("big-meal", 50, category(Category.MEALS).and(amountOver(7500)), Decision.REVIEW),
                new ConditionRule("no-receipt", 100, receipt(false).and(amountOver(2500)), Decision.REJECT),
                new ConditionRule("big-trip", 40,
                        category(Category.TRAVEL).or(category(Category.LODGING)).and(amountOver(30000)), Decision.REVIEW));
        RuleEngine engine = new RuleEngine(rules, Decision.APPROVE);

        for (Expense expense : expenses()) {
            Outcome outcome = engine.evaluate(expense);
            System.out.println(describe(expense) + ": " + outcome.decision() + " by "
                    + outcome.ruleName().orElse("the default"));
        }
    }

    static List<Expense> expenses() {
        return List.of(
                new Expense("E1", "Ana", Category.MEALS, 9240, true),
                new Expense("E2", "Ben", Category.OFFICE, 3000, false),
                new Expense("E3", "Chen", Category.TRAVEL, 62000, true),
                new Expense("E4", "Dina", Category.OFFICE, 4500, true),
                new Expense("E5", "Eli", Category.MEALS, 800, false));
    }

    static String describe(Expense expense) {
        return String.format("%s %s %s %d.%02d %s", expense.id(), expense.employee(), expense.category(),
                expense.amountCents() / 100, expense.amountCents() % 100, expense.hasReceipt() ? "with receipt" : "no receipt");
    }
}
