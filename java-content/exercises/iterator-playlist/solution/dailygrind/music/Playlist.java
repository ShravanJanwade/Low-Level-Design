package dailygrind.music;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.ConcurrentModificationException;
import java.util.Iterator;
import java.util.List;
import java.util.NoSuchElementException;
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
        return new TrackIterator(positionsInOrder());
    }

    /** Plays every track once, in an order chosen by the given random number generator. */
    public Iterable<Track> shuffled(Random random) {
        Objects.requireNonNull(random, "random");
        List<Integer> order = positionsInOrder();
        Collections.shuffle(order, random);
        return () -> new TrackIterator(order);
    }

    private List<Integer> positionsInOrder() {
        List<Integer> positions = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            positions.add(i);
        }
        return positions;
    }

    /** A cursor over a list of positions in the track array. */
    private final class TrackIterator implements Iterator<Track> {
        private final List<Integer> positions;
        private final int expectedChanges = changes;
        private int next;

        TrackIterator(List<Integer> positions) {
            this.positions = List.copyOf(positions);
        }

        @Override
        public boolean hasNext() {
            return next < positions.size();
        }

        @Override
        public Track next() {
            if (changes != expectedChanges) {
                throw new ConcurrentModificationException("the playlist changed while it was playing");
            }
            if (!hasNext()) {
                throw new NoSuchElementException("no more tracks");
            }
            return tracks[positions.get(next++)];
        }
    }
}
