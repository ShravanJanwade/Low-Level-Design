package trafficsignal;

import java.util.List;
import trafficsignal.control.ControlCenter;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;
import trafficsignal.signal.TrafficSignal;

/** The night-mode extension: one call on the control center sets the whole corridor flashing, and another wakes it. */
public final class Main {
    public static void main(String[] args) {
        Timings timings = new Timings(30, 5, 10, 10);
        List<TrafficSignal> corridor = List.of(new TrafficSignal(timings), new TrafficSignal(timings));
        ControlCenter center = new ControlCenter(corridor);

        tick(center, 12);
        center.nightMode(true);
        tick(center, 600);
        show("After ten minutes of night mode", corridor);
        center.nightMode(false);
        show("Morning", corridor);
    }

    private static void tick(ControlCenter center, int seconds) {
        for (int i = 0; i < seconds; i++) {
            center.tick();
        }
    }

    private static void show(String moment, List<TrafficSignal> corridor) {
        System.out.println(moment + ":");
        for (TrafficSignal signal : corridor) {
            System.out.println("  " + signal.phase() + " north-south " + signal.lightFor(Road.NORTH_SOUTH)
                    + ", east-west " + signal.lightFor(Road.EAST_WEST));
        }
    }
}
