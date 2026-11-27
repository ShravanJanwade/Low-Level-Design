package trafficsignal;

import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;
import trafficsignal.signal.TrafficSignal;

/** Runs part 1: one intersection through a full cycle, printing each change of phase. */
public final class Main {
    private static final int CYCLE_SECONDS = 16;

    public static void main(String[] args) {
        TrafficSignal signal = new TrafficSignal(new Timings(6, 2, 4, 3));
        System.out.println("Green 6 s, yellow 2 s");
        print(0, signal);
        for (int second = 1; second <= CYCLE_SECONDS; second++) {
            Phase before = signal.phase();
            signal.tick();
            if (signal.phase() != before) {
                print(second, signal);
            }
        }
    }

    private static void print(int second, TrafficSignal signal) {
        System.out.printf("%3d s  %-9s north-south %-6s east-west %s%n", second, signal.phase(),
                signal.lightFor(Road.NORTH_SOUTH), signal.lightFor(Road.EAST_WEST));
    }
}
