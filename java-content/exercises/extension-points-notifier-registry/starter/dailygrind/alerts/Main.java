package dailygrind.alerts;

import java.util.Map;

/** Sends three ready alerts, then lists the channels the café offers. */
public class Main {
    public static void main(String[] args) {
        NotifierRegistry notifiers = Channels.standard();
        ReadyAlerts alerts = new ReadyAlerts(notifiers, Map.of("Maya", "email", "Sam", "push"));

        System.out.println(alerts.drinkReady("Maya", "latte"));
        System.out.println(alerts.drinkReady("Sam", "mocha"));
        System.out.println(alerts.drinkReady("Ada", "tea"));
        System.out.println("Channels: " + notifiers.channels());
    }
}
