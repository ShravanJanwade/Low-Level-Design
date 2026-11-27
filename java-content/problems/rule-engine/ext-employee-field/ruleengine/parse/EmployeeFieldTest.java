package ruleengine.parse;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import ruleengine.engine.RuleEngine;
import ruleengine.model.Category;
import ruleengine.model.Decision;
import ruleengine.model.Expense;
import ruleengine.rule.Rule;

@DisplayName("The employee field")
class EmployeeFieldTest {
    @Test
    @DisplayName("a rule can name the employee who made the claim, and explains itself")
    void employeeClause() {
        List<Rule> rules = RuleParser.parse("new-hire; 90; REVIEW; employee = Fay AND amount > 5000");
        RuleEngine engine = new RuleEngine(rules, Decision.APPROVE);

        assertEquals("new-hire: employee = Fay AND amount > 5000",
                engine.evaluate(new Expense("E1", "Fay", Category.MEALS, 6000, true)).explanation());
        assertEquals(Decision.APPROVE, engine.evaluate(new Expense("E2", "Ana", Category.MEALS, 6000, true)).decision());
    }
}
