package trafficsignal;

import java.util.List;
import trafficsignal.control.ControlCenter;
import trafficsignal.model.Timings;
import trafficsignal.signal.TrafficSignal;

/** Runs all three parts: a corridor of three intersections lets an ambulance through, then returns to its cycle. */
public final class Main {
    private static final List<String> NAMES = List.of("Elm", "Oak", "Pine");

    public static void main(String[] args) {
        Timings timings = new Timings(30, 5, 10, 10);
        List<TrafficSignal> corridor = List.of(new TrafficSignal(timings), new TrafficSignal(timings), new TrafficSignal(timings));
        ControlCenter center = new ControlCenter(corridor);

        run(center, 35);
        show("East-west traffic is moving", corridor);
        corridor.get(0).requestCrossing();
        show("Someone presses the crossing button at Elm", corridor);

        center.emergencyApproaching(0);
        show("Ambulance heading north approaches Elm", corridor);
        run(center, 5);
        show("Five seconds later", corridor);
        run(center, 20);
        show("Twenty seconds later, the greens are still held", corridor);

        center.emergencyPassed(0);
        center.emergencyApproaching(1);
        show("Ambulance passes Elm and approaches Oak", corridor);
        center.emergencyPassed(1);
        center.emergencyApproaching(2);
        center.emergencyPassed(2);
        show("Ambulance passes Oak and Pine", corridor);

        run(center, 15);
        show("Fifteen seconds later, Elm serves the waiting pedestrian", corridor);
    }

    private static void run(ControlCenter center, int seconds) {
        for (int i = 0; i < seconds; i++) {
            center.tick();
        }
    }

    private static void show(String moment, List<TrafficSignal> corridor) {
        StringBuilder line = new StringBuilder(moment).append(":");
        for (int i = 0; i < corridor.size(); i++) {
            TrafficSignal signal = corridor.get(i);
            line.append(String.format("%n  %-4s %-9s %2d s left%s", NAMES.get(i), signal.phase(), signal.secondsLeft(),
                    signal.isPreempted() ? ", held for the emergency" : ""));
        }
        System.out.println(line);
    }
}
