package dailygrind.music;

import java.util.Random;

/** Plays the morning playlist in order, then in a shuffled order from a fixed seed. */
public class Main {
    private static final long SEED = 42;

    public static void main(String[] args) {
        Playlist morning = new Playlist();
        morning.add(new Track("Sunrise", 214));
        morning.add(new Track("First Pour", 187));
        morning.add(new Track("Steam", 242));
        morning.add(new Track("Last Call", 199));

        for (Track track : morning) {
            System.out.println("play " + track.title());
        }
        for (Track track : morning.shuffled(new Random(SEED))) {
            System.out.println("shuffle " + track.title());
        }
    }
}
