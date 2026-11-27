package trafficsignal;

import trafficsignal.model.Phase;
import trafficsignal.model.Road;
import trafficsignal.model.Timings;
import trafficsignal.signal.TrafficSignal;

/** The turn-arrow extension: after east-west's turn, north-south starts with a protected left-turn arrow. */
public final class Main {
    private static final int RUN_SECONDS = 30;

    public static void main(String[] args) {
        TrafficSignal signal = new TrafficSignal(new Timings(6, 2, 4, 3));
        print(0, signal);
        for (int second = 1; second <= RUN_SECONDS; second++) {
            Phase before = signal.phase();
            signal.tick();
            if (signal.phase() != before) {
                print(second, signal);
            }
        }
    }

    private static void print(int second, TrafficSignal signal) {
        System.out.printf("%3d s  %-9s north-south %-11s east-west %s%n", second, signal.phase(),
                signal.lightFor(Road.NORTH_SOUTH), signal.lightFor(Road.EAST_WEST));
    }
}
