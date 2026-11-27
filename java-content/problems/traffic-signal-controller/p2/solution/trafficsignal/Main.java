package trafficsignal;

import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;
import trafficsignal.signal.TrafficSignal;

/** Runs parts 1 and 2: a pedestrian presses the button partway through a green, and a walk phase follows. */
public final class Main {
    private static final int RUN_SECONDS = 24;
    private static final int BUTTON_PRESSED_AT = 4;

    public static void main(String[] args) {
        TrafficSignal signal = new TrafficSignal(new Timings(6, 2, 4, 3));
        System.out.println("Green 6 s, yellow 2 s, walk 4 s, minimum green 3 s");
        print(0, signal);
        for (int second = 1; second <= RUN_SECONDS; second++) {
            Phase before = signal.phase();
            signal.tick();
            if (second == BUTTON_PRESSED_AT) {
                System.out.println("  " + second + " s  crossing button pressed");
                signal.requestCrossing();
            }
            if (signal.phase() != before) {
                print(second, signal);
            }
        }
    }

    private static void print(int second, TrafficSignal signal) {
        System.out.printf("%3d s  %-9s north-south %-6s east-west %-6s pedestrians %s%n", second, signal.phase(),
                signal.lightFor(Road.NORTH_SOUTH), signal.lightFor(Road.EAST_WEST), signal.pedestrianLight());
    }
}
