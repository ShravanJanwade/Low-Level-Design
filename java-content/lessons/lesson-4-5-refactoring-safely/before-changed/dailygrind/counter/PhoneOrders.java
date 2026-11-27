package dailygrind.counter;

import java.util.List;

/** The phone-order screen. Its pricing was pasted from Till years ago. */
public class PhoneOrders {
    public String quote(List<String> items, boolean isMember) {
        long sum = 0;
        for (String item : items) {
            if (item.equals("ESPRESSO")) {
                sum += 250;
            } else if (item.startsWith("LATTE")) {
                sum += 400;
                if (item.endsWith("+OAT")) {
                    sum += 70;
                }
            } else {
                sum += 300;
            }
        }
        if (isMember && items.size() >= 3) {
            sum -= sum / 10;
        }
        sum += sum * 8 / 100;
        return items.size() + " drinks, " + sum + " cents";
    }
}
