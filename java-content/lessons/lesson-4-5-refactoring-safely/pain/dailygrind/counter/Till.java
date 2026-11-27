package dailygrind.counter;

import java.util.List;

/** Rings up counter orders. The oldest code in the café, and it has never had a test. */
public class Till {
    public long total(List<String> drinks, boolean member) {
        long t = 0;
        for (String d : drinks) {
            if (d.equals("ESPRESSO")) {
                t += 250;
            } else if (d.startsWith("LATTE")) {
                t += 400;
                if (d.endsWith("+OAT")) {
                    t += 50;
                }
            } else {
                t += 300;
            }
        }
        if (member && drinks.size() >= 3) {
            t -= t / 10;
        }
        return t + t * 8 / 100;
    }
}
