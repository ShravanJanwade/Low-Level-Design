package ruleengine.engine;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.parse.RuleFormatException;

@DisplayName("Reloading rules")
class RuleBookTest {
    private static final Expense MEAL = new Expense("E1", "Ana", Category.MEALS, 6000, true);

    @Test
    @DisplayName("after a reload, claims are judged by the new rules")
    void reload() {
        RuleBook book = new RuleBook("big-meal; 50; REVIEW; category = MEALS AND amount > 7500", Decision.APPROVE);
        assertEquals(Decision.APPROVE, book.evaluate(MEAL).decision());

        book.reload("big-meal; 50; REVIEW; category = MEALS AND amount > 5000");

        assertEquals(Decision.REVIEW, book.evaluate(MEAL).decision());
    }

    @Test
    @DisplayName("a reload that cannot be read keeps the old rules")
    void badReload() {
        RuleBook book = new RuleBook("all-meals; 50; REVIEW; category = MEALS", Decision.APPROVE);

        assertThrows(RuleFormatException.class, () -> book.reload("all-meals; fifty; REVIEW; category = MEALS"));

        assertEquals(Decision.REVIEW, book.evaluate(MEAL).decision());
    }
}
