package dailygrind.music;

import java.util.Arrays;
import java.util.Iterator;
import java.util.Objects;
import java.util.Random;

/** The café's background music. Its tracks live in a growing array that callers never see. */
public final class Playlist implements Iterable<Track> {
    private static final int FIRST_CAPACITY = 4;

    private Track[] tracks = new Track[FIRST_CAPACITY];
    private int size;
    private int changes; // bumped by every add, so iterators can fail fast

    public void add(Track track) {
        Objects.requireNonNull(track, "track");
        if (size == tracks.length) {
            tracks = Arrays.copyOf(tracks, tracks.length * 2);
        }
        tracks[size] = track;
        size++;
        changes++;
    }

    public int size() {
        return size;
    }

    /** Plays the tracks in the order they were added. */
    @Override
    public Iterator<Track> iterator() {
        throw new UnsupportedOperationException("Return an iterator that walks the tracks in the order they were added");
    }

    /** Plays every track once, in an order chosen by the given random number generator. */
    public Iterable<Track> shuffled(Random random) {
        throw new UnsupportedOperationException("Return an Iterable whose iterator walks the tracks in a shuffled order");
    }
}
