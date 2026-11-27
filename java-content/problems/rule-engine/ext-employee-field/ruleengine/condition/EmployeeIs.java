package ruleengine.condition;

import java.util.Objects;
import ruleengine.model.Expense;

/** Met when the expense was claimed by one employee: "employee = Ana". */
record EmployeeIs(String employee) implements Condition {
    EmployeeIs {
        Objects.requireNonNull(employee, "employee");
    }

    @Override
    public boolean test(Expense expense) {
        return expense.employee().equals(employee);
    }

    @Override
    public String describe() {
        return "employee = " + employee;
    }
}
