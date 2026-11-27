package dailygrind.payroll;

import java.util.List;

/** Pays Maya for a short weekday shift and a long weekend one. */
public class Main {
    public static void main(String[] args) {
        List<Shift> week = List.of(new Shift(6, false), new Shift(10, true));
        System.out.println("payroll: " + new Payroll().weeklyPayCents(week) + " cents");
        System.out.println("payslip: " + new Payslip().summary("Maya", week));
    }
}
